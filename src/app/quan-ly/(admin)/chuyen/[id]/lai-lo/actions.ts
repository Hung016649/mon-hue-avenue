"use server";
// Chi phí của chuyến + đóng/mở lại chuyến. MỌI Server Action của admin gọi requireAdmin() ở dòng đầu.
// Chuyến đã đóng thì khóa thêm/sửa/xóa chi phí (phải mở lại chuyến trước).

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getTripById, getTripCounts } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { EXPENSE_CATEGORIES, type ExpenseCategory } from "@/lib/expense-labels";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteImageIfUnused } from "@/lib/upload";

export type ExpenseFormState = {
  error?: string;
  fieldErrors?: { category?: string; amount?: string };
};

const CLOSED_MESSAGE = "Chuyến đã đóng, cần mở lại chuyến trước khi sửa chi phí.";
const GENERIC_ERROR = "Có lỗi xảy ra, bạn thử lại nhé.";
const MAX_MONEY = 100_000_000; // chặn gõ thừa số 0

function backPath(tripId: string) {
  return `/quan-ly/chuyen/${tripId}/lai-lo`;
}

/** Đọc và kiểm tra form chi phí */
function parseExpense(formData: FormData): { errors: ExpenseFormState } | { fields: { category: ExpenseCategory; amount: number; note: string | null } } {
  const category = String(formData.get("category") ?? "");
  const digits = String(formData.get("amount") ?? "").replace(/[.,\s]|đ/g, "");
  const note = String(formData.get("note") ?? "").trim();

  const fieldErrors: NonNullable<ExpenseFormState["fieldErrors"]> = {};
  if (!EXPENSE_CATEGORIES.includes(category as ExpenseCategory)) fieldErrors.category = "Vui lòng chọn loại chi phí";
  const amount = /^\d+$/.test(digits) ? Number(digits) : NaN;
  if (!Number.isFinite(amount) || amount <= 0 || amount > MAX_MONEY) {
    fieldErrors.amount = "Số tiền chưa đúng (số đồng lớn hơn 0, ví dụ 150000)";
  }
  if (Object.keys(fieldErrors).length > 0) return { errors: { fieldErrors } };
  if (note.length > 200) return { errors: { error: "Ghi chú tối đa 200 ký tự" } };

  return { fields: { category: category as ExpenseCategory, amount, note: note || null } };
}

export async function createExpense(tripId: string, _prev: ExpenseFormState, formData: FormData): Promise<ExpenseFormState> {
  await requireAdmin();
  const trip = await getTripById(tripId);
  if (!trip) return { error: "Không tìm thấy chuyến." };
  if (trip.status === "closed") return { error: CLOSED_MESSAGE };

  const parsed = parseExpense(formData);
  if ("errors" in parsed) return parsed.errors;

  const { error } = await createAdminClient().from("expenses").insert({ ...parsed.fields, trip_id: tripId });
  if (error) return { error: GENERIC_ERROR };

  redirect(backPath(tripId));
}

export async function updateExpense(
  tripId: string,
  expenseId: string,
  _prev: ExpenseFormState,
  formData: FormData,
): Promise<ExpenseFormState> {
  await requireAdmin();
  const trip = await getTripById(tripId);
  if (!trip) return { error: "Không tìm thấy chuyến." };
  if (trip.status === "closed") return { error: CLOSED_MESSAGE };

  const parsed = parseExpense(formData);
  if ("errors" in parsed) return parsed.errors;

  const { data, error } = await createAdminClient()
    .from("expenses")
    .update(parsed.fields)
    .eq("id", expenseId)
    .eq("trip_id", tripId) // khoản chi phí phải thuộc đúng chuyến
    .select("id");
  if (error) return { error: GENERIC_ERROR };
  if (!data || data.length === 0) return { error: "Không tìm thấy khoản chi phí." };

  redirect(backPath(tripId));
}

export async function deleteExpense(tripId: string, expenseId: string): Promise<{ error?: string }> {
  await requireAdmin();
  const trip = await getTripById(tripId);
  if (!trip) return { error: "Không tìm thấy chuyến." };
  if (trip.status === "closed") return { error: CLOSED_MESSAGE };

  const { data, error } = await createAdminClient()
    .from("expenses")
    .delete()
    .eq("id", expenseId)
    .eq("trip_id", tripId)
    .select("id");
  if (error || !data || data.length === 0) return { error: GENERIC_ERROR };

  redirect(backPath(tripId));
}

/** Đóng chuyến = đổi trạng thái sang `closed`, KHÔNG xóa dữ liệu. Chỉ đóng được chuyến đang mở. */
export async function closeTrip(tripId: string): Promise<{ error?: string }> {
  await requireAdmin();
  // Cập nhật có điều kiện: chỉ đổi khi đang `open`, tránh đóng nhầm chuyến nháp hoặc đóng hai lần
  const { data, error } = await createAdminClient()
    .from("trips")
    .update({ status: "closed" })
    .eq("id", tripId)
    .eq("status", "open")
    .select("id");
  if (error) return { error: GENERIC_ERROR };
  if (!data || data.length === 0) return { error: "Chỉ đóng được chuyến đang mở." };

  revalidatePath("/quan-ly", "layout"); // làm mới mọi trang quản lý (nhãn, nút bị khóa...)
  return {};
}

/** Mở lại chuyến đã đóng (để sửa số liệu). Chuyến trở lại trạng thái `open`; "đã chốt" vẫn suy ra từ hạn chốt. */
export async function reopenTrip(tripId: string): Promise<{ error?: string }> {
  await requireAdmin();
  const { data, error } = await createAdminClient()
    .from("trips")
    .update({ status: "open" })
    .eq("id", tripId)
    .eq("status", "closed")
    .select("id");
  if (error) return { error: GENERIC_ERROR };
  if (!data || data.length === 0) return { error: "Chuyến này không ở trạng thái đã đóng." };

  revalidatePath("/quan-ly", "layout");
  return {};
}

/**
 * XÓA chuyến (không khôi phục được), dùng để dọn chuyến rác. Xóa luôn đơn, món, chi phí và ảnh món của chuyến.
 * - Chuyến đã đóng mà có đơn hoặc chi phí là lịch sử: phải mở lại chuyến trước.
 * - Chuyến có đơn: phải gõ đúng tên chuyến để xác nhận (kiểm tra ở server, không chỉ ở giao diện).
 */
export async function deleteTrip(tripId: string, confirmName: string): Promise<{ error?: string }> {
  await requireAdmin();
  const trip = await getTripById(tripId);
  if (!trip) return { error: "Không tìm thấy chuyến." };

  const counts = await getTripCounts(tripId);
  if (trip.status === "closed" && (counts.orders > 0 || counts.expenses > 0)) {
    return { error: "Chuyến đã đóng có đơn hoặc chi phí. Cần mở lại chuyến trước khi xóa." };
  }
  if (counts.orders > 0 && confirmName.trim() !== trip.name.trim()) {
    return { error: "Tên chuyến gõ chưa đúng nên chưa xóa." };
  }

  const supabase = createAdminClient();
  // Nhớ các ảnh của món để dọn sau khi xóa xong
  const { data: items } = await supabase.from("items").select("image_url").eq("trip_id", tripId);
  const imageUrls = [...new Set((items ?? []).map((i) => i.image_url as string | null).filter((u): u is string => Boolean(u)))];

  // Xóa đơn trước (món trong đơn đi theo), rồi mới xóa chuyến (món và chi phí đi theo):
  // khóa ngoại từ đơn tới chuyến là RESTRICT nên không thể xóa chuyến khi còn đơn.
  const deletedOrders = await supabase.from("orders").delete().eq("trip_id", tripId);
  if (deletedOrders.error) return { error: GENERIC_ERROR };
  const deletedTrip = await supabase.from("trips").delete().eq("id", tripId);
  if (deletedTrip.error) return { error: "Chưa xóa hết được (có thể vừa có đơn mới). Bạn thử lại nhé." };

  // Ảnh có thể đang được món của chuyến khác dùng chung (do Sao chép chuyến), nên chỉ xóa file khi không còn ai dùng
  for (const url of imageUrls) await deleteImageIfUnused(url);

  revalidatePath("/quan-ly", "layout");
  redirect("/quan-ly");
}
