"use server";
// Tạo/sửa chuyến. MỌI Server Action của admin phải gọi requireAdmin() ở dòng đầu:
// layout chỉ chặn việc xem trang, không chặn được người gọi thẳng Server Action.

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { fromVnInputValue } from "@/lib/format";
import { makeTripSlug } from "@/lib/slug";
import { getTripById } from "@/lib/admin-trips";
import { createAdminClient } from "@/lib/supabase/admin";

export type TripFormState = {
  error?: string;
  fieldErrors?: { name?: string; closes_at?: string; depart_date?: string; delivery_date?: string };
};

type TripFields = {
  name: string;
  depart_date: string | null;
  closes_at: string; // ISO UTC
  delivery_date: string | null;
  note: string | null;
};

/** "2026-12-11" hợp lệ? (ô date của trình duyệt luôn gửi đúng dạng này, nhưng server vẫn kiểm lại) */
function isValidDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(value + "T00:00:00Z").getTime());
}

function parseTripForm(formData: FormData): { errors: TripFormState } | { fields: TripFields } {
  const name = String(formData.get("name") ?? "").trim();
  const departRaw = String(formData.get("depart_date") ?? "").trim();
  const closesRaw = String(formData.get("closes_at") ?? "").trim();
  const deliveryRaw = String(formData.get("delivery_date") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();

  const fieldErrors: NonNullable<TripFormState["fieldErrors"]> = {};
  if (!name) fieldErrors.name = "Vui lòng nhập tên chuyến";
  else if (name.length > 100) fieldErrors.name = "Tên chuyến quá dài";
  if (departRaw && !isValidDate(departRaw)) fieldErrors.depart_date = "Ngày đi chưa đúng";
  if (deliveryRaw && !isValidDate(deliveryRaw)) fieldErrors.delivery_date = "Ngày giao chưa đúng";
  const closesAt = fromVnInputValue(closesRaw); // ô giờ được hiểu là giờ Việt Nam
  if (!closesAt) fieldErrors.closes_at = "Vui lòng chọn hạn chốt đơn";
  if (Object.keys(fieldErrors).length > 0 || !closesAt) return { errors: { fieldErrors } };
  if (note.length > 1000) return { errors: { error: "Ghi chú quá dài (tối đa 1000 ký tự)" } };

  return {
    fields: {
      name,
      depart_date: departRaw || null,
      closes_at: closesAt,
      delivery_date: deliveryRaw || null,
      note: note || null,
    },
  };
}

const PAST_DEADLINE: TripFormState = {
  fieldErrors: { closes_at: "Hạn chốt phải ở tương lai thì khách mới đặt được. Muốn chuẩn bị trước thì bấm Lưu nháp." },
};

export async function createTrip(_prev: TripFormState, formData: FormData): Promise<TripFormState> {
  await requireAdmin();

  const parsed = parseTripForm(formData);
  if ("errors" in parsed) return parsed.errors;
  const { fields } = parsed;

  // Nút "Tạo chuyến" tạo chuyến mở; nút "Lưu nháp" tạo chuyến nháp (khách chưa thấy)
  const status = formData.get("intent") === "draft" ? "draft" : "open";
  if (status === "open" && new Date(fields.closes_at).getTime() <= Date.now()) return PAST_DEADLINE;

  const supabase = createAdminClient();

  // Slug có đuôi ngẫu nhiên; trùng (rất hiếm) thì thử lại với đuôi khác
  let tripId: string | null = null;
  for (let attempt = 0; attempt < 5 && !tripId; attempt++) {
    const { data, error } = await supabase
      .from("trips")
      .insert({ ...fields, slug: makeTripSlug(fields.name), status })
      .select("id")
      .single();
    if (data) tripId = data.id as string;
    else if (error?.code !== "23505") return { error: "Có lỗi khi tạo chuyến, bạn thử lại nhé." };
  }
  if (!tripId) return { error: "Có lỗi khi tạo chuyến, bạn thử lại nhé." };

  // Sao chép menu từ chuyến trước (nếu chọn): copy món, giá, đơn vị, ảnh... nhưng KHÔNG copy tick "đã mua"
  const copyFrom = String(formData.get("copy_from") ?? "");
  if (copyFrom) {
    const { data: oldItems, error: readError } = await supabase.from("items").select("*").eq("trip_id", copyFrom);
    if (readError) {
      await supabase.from("trips").delete().eq("id", tripId);
      return { error: "Không đọc được menu của chuyến trước, bạn thử lại nhé." };
    }
    if (oldItems && oldItems.length > 0) {
      const { error: copyError } = await supabase.from("items").insert(
        oldItems.map((i) => ({
          trip_id: tripId,
          name: i.name,
          short_name: i.short_name,
          description: i.description,
          price: i.price,
          unit: i.unit,
          image_url: i.image_url,
          cost_price: i.cost_price,
          is_active: i.is_active,
          sort_order: i.sort_order,
        })),
      );
      if (copyError) {
        await supabase.from("trips").delete().eq("id", tripId); // dọn để không để lại chuyến thiếu menu
        return { error: "Không sao chép được menu, bạn thử lại nhé." };
      }
    }
  }

  redirect(`/quan-ly/chuyen/${tripId}`);
}

export async function updateTrip(tripId: string, _prev: TripFormState, formData: FormData): Promise<TripFormState> {
  await requireAdmin();

  const trip = await getTripById(tripId);
  if (!trip) return { error: "Không tìm thấy chuyến." };
  // Chuyến đã đóng: phải bấm "Mở lại chuyến" trước rồi mới sửa (quy tắc mục 6, làm ở bước đóng chuyến)
  if (trip.status === "closed") return { error: "Chuyến đã đóng, cần mở lại chuyến trước khi sửa." };

  const parsed = parseTripForm(formData);
  if ("errors" in parsed) return parsed.errors;
  const { fields } = parsed;

  // Nút "Mở đặt hàng" đổi chuyến nháp thành chuyến mở
  const publish = formData.get("intent") === "publish" && trip.status === "draft";
  if (publish && new Date(fields.closes_at).getTime() <= Date.now()) return PAST_DEADLINE;

  const { error } = await createAdminClient()
    .from("trips")
    .update({ ...fields, ...(publish ? { status: "open" } : {}) })
    .eq("id", tripId);
  if (error) return { error: "Có lỗi khi lưu chuyến, bạn thử lại nhé." };

  redirect(`/quan-ly/chuyen/${tripId}`);
}
