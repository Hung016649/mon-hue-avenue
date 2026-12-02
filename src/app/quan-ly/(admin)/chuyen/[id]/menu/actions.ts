"use server";
// Thêm/sửa món, bật/tắt bán. MỌI Server Action của admin gọi requireAdmin() ở dòng đầu.
// Chuyến đã đóng thì không sửa menu (phải mở lại chuyến trước).

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getTripById, getTripItem } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteImageByUrl, deleteImageIfUnused, saveImage } from "@/lib/upload";

export type ItemFormState = {
  error?: string;
  fieldErrors?: { name?: string; short_name?: string; price?: string; cost_price?: string; unit?: string };
};

const MAX_MONEY = 100_000_000; // chặn gõ thừa số 0
const CLOSED_MESSAGE = "Chuyến đã đóng, cần mở lại chuyến trước khi sửa menu.";

/** "120.000" hoặc "120000đ" -> 120000. Rỗng thì trả null; không phải số hợp lệ thì trả NaN. */
function parseMoney(raw: string): number | null {
  const digits = raw.replace(/[.,\s]|đ/g, "");
  if (digits === "") return null;
  if (!/^\d+$/.test(digits)) return NaN;
  const n = Number(digits);
  return n > MAX_MONEY ? NaN : n;
}

type ItemFields = {
  name: string;
  short_name: string | null;
  description: string | null;
  price: number;
  unit: string;
  cost_price: number;
  is_active: boolean;
};

function parseItemForm(formData: FormData): { errors: ItemFormState } | { fields: ItemFields } {
  const name = String(formData.get("name") ?? "").trim();
  const shortName = String(formData.get("short_name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const unit = String(formData.get("unit") ?? "").trim();
  const price = parseMoney(String(formData.get("price") ?? ""));
  const cost = parseMoney(String(formData.get("cost_price") ?? ""));

  const fieldErrors: NonNullable<ItemFormState["fieldErrors"]> = {};
  if (!name) fieldErrors.name = "Vui lòng nhập tên món";
  else if (name.length > 100) fieldErrors.name = "Tên món quá dài";
  if (shortName.length > 30) fieldErrors.short_name = "Tên ngắn tối đa 30 ký tự";
  if (price === null || Number.isNaN(price)) fieldErrors.price = "Giá bán chưa đúng (số đồng, ví dụ 120000)";
  if (cost !== null && Number.isNaN(cost)) fieldErrors.cost_price = "Giá vốn chưa đúng (số đồng, ví dụ 80000)";
  if (!unit) fieldErrors.unit = "Vui lòng nhập đơn vị (cây, hộp, túi...)";
  else if (unit.length > 30) fieldErrors.unit = "Đơn vị tối đa 30 ký tự";
  if (Object.keys(fieldErrors).length > 0) return { errors: { fieldErrors } };
  if (description.length > 300) return { errors: { error: "Mô tả tối đa 300 ký tự" } };

  return {
    fields: {
      name,
      short_name: shortName || null,
      description: description || null,
      price: price as number,
      unit,
      cost_price: (cost as number | null) ?? 0, // giá vốn để trống thì coi là 0
      is_active: formData.get("is_active") === "on",
    },
  };
}

/** Lấy file ảnh người dùng chọn (nếu có) */
function pickedImage(formData: FormData): File | null {
  const f = formData.get("image");
  return f instanceof File && f.size > 0 ? f : null;
}

export async function createItem(tripId: string, _prev: ItemFormState, formData: FormData): Promise<ItemFormState> {
  await requireAdmin();
  const trip = await getTripById(tripId);
  if (!trip) return { error: "Không tìm thấy chuyến." };
  if (trip.status === "closed") return { error: CLOSED_MESSAGE };

  const parsed = parseItemForm(formData);
  if ("errors" in parsed) return parsed.errors;

  let imageUrl: string | null = null;
  const file = pickedImage(formData);
  if (file) {
    const saved = await saveImage(file, `items/${tripId}`);
    if ("error" in saved) return { error: saved.error };
    imageUrl = saved.url;
  }

  const supabase = createAdminClient();
  // Món mới đứng cuối menu
  const { data: last } = await supabase
    .from("items")
    .select("sort_order")
    .eq("trip_id", tripId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase
    .from("items")
    .insert({ ...parsed.fields, trip_id: tripId, image_url: imageUrl, sort_order: ((last?.sort_order as number) ?? 0) + 1 });
  if (error) {
    await deleteImageByUrl(imageUrl); // dọn ảnh vừa tải lên
    return { error: "Có lỗi khi thêm món, bạn thử lại nhé." };
  }

  redirect(`/quan-ly/chuyen/${tripId}/menu`);
}

export async function updateItem(
  tripId: string,
  itemId: string,
  _prev: ItemFormState,
  formData: FormData,
): Promise<ItemFormState> {
  await requireAdmin();
  const trip = await getTripById(tripId);
  if (!trip) return { error: "Không tìm thấy chuyến." };
  if (trip.status === "closed") return { error: CLOSED_MESSAGE };
  const item = await getTripItem(tripId, itemId);
  if (!item) return { error: "Không tìm thấy món." };

  const parsed = parseItemForm(formData);
  if ("errors" in parsed) return parsed.errors;

  // Ảnh: chọn ảnh mới thì thay; tick "Xóa ảnh" thì bỏ; không làm gì thì giữ ảnh cũ
  let imageUrl = item.image_url;
  const file = pickedImage(formData);
  if (file) {
    const saved = await saveImage(file, `items/${tripId}`);
    if ("error" in saved) return { error: saved.error };
    imageUrl = saved.url;
  } else if (formData.get("remove_image") === "on") {
    imageUrl = null;
  }

  // Đổi giá chỉ ảnh hưởng đơn đặt sau này: đơn cũ giữ giá lúc đặt (lưu ở order_items)
  const { error } = await createAdminClient()
    .from("items")
    .update({ ...parsed.fields, image_url: imageUrl })
    .eq("id", itemId)
    .eq("trip_id", tripId);
  if (error) {
    if (imageUrl !== item.image_url) await deleteImageByUrl(imageUrl);
    return { error: "Có lỗi khi lưu món, bạn thử lại nhé." };
  }
  // Dọn ảnh cũ, nhưng chỉ khi không còn món nào khác (ví dụ ở chuyến được sao chép) dùng chung file đó
  if (imageUrl !== item.image_url) await deleteImageIfUnused(item.image_url);

  redirect(`/quan-ly/chuyen/${tripId}/menu`);
}

/** Công tắc "Đang bán" ở danh sách menu. Tắt = ẩn món khỏi trang đặt hàng của khách. */
export async function toggleItemActive(tripId: string, itemId: string, active: boolean): Promise<{ error?: string }> {
  await requireAdmin();
  const trip = await getTripById(tripId);
  if (!trip) return { error: "Không tìm thấy chuyến." };
  if (trip.status === "closed") return { error: CLOSED_MESSAGE };

  const { data, error } = await createAdminClient()
    .from("items")
    .update({ is_active: active })
    .eq("id", itemId)
    .eq("trip_id", tripId)
    .select("id");
  if (error || !data || data.length === 0) return { error: "Không đổi được trạng thái món, bạn thử lại nhé." };

  revalidatePath(`/quan-ly/chuyen/${tripId}/menu`);
  return {};
}
