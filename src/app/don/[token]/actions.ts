"use server";
// Hủy đơn của khách. Điều kiện khóa kiểm tra Ở ĐÂY (server) cho mọi yêu cầu, không chỉ ẩn nút ở giao diện.

import { revalidatePath } from "next/cache";
import { canCustomerModify, getOrderByToken } from "@/lib/orders";
import { createAdminClient } from "@/lib/supabase/admin";

export type CancelOrderState = { error?: string };

export async function cancelOrder(
  token: string,
  _prev: CancelOrderState,
  _formData: FormData,
): Promise<CancelOrderState> {
  const order = await getOrderByToken(token);
  if (!order) return { error: "Không tìm thấy đơn." };

  if (!canCustomerModify(order)) {
    return { error: "Đơn đã chốt nên không hủy được nữa. Bạn vui lòng liên hệ shop nhé." };
  }

  // Cập nhật có kèm điều kiện: nếu giữa chừng admin đã đổi trạng thái hoặc ghi tiền thì không hủy nữa (tránh đua nhau)
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .update({ status: "cancelled" })
    .eq("id", order.id)
    .eq("status", "received")
    .eq("amount_paid", 0)
    .select("id");
  if (error) return { error: "Có lỗi khi hủy đơn, bạn thử lại giúp mình nhé." };
  if (!data || data.length === 0) {
    return { error: "Đơn vừa được shop cập nhật nên không hủy được nữa. Bạn vui lòng liên hệ shop nhé." };
  }

  revalidatePath(`/don/${token}`); // làm mới trang đơn để hiện trạng thái "Đã hủy"
  return {};
}
