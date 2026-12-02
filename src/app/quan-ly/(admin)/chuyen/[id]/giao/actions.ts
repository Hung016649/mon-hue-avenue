"use server";
// Tick "Đã giao" ở màn Giao. Tick thì đơn chuyển sang "đã giao" (có thể kèm ghi đã thu đủ tiền);
// bỏ tick thì quay lại "sẵn sàng giao".

import { revalidatePath } from "next/cache";
import { getTripOrder } from "@/lib/admin-orders";
import { getTripById } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function setDelivered(
  tripId: string,
  orderId: string,
  delivered: boolean,
  collectAll: boolean, // true: ghi luôn "đã thu đủ" (amount_paid = tổng tiền)
): Promise<{ error?: string }> {
  await requireAdmin();
  const trip = await getTripById(tripId);
  if (!trip) return { error: "Không tìm thấy chuyến." };
  if (trip.status === "closed") return { error: "Chuyến đã đóng, cần mở lại chuyến trước khi sửa." };
  const order = await getTripOrder(tripId, orderId);
  if (!order) return { error: "Không tìm thấy đơn." };
  if (order.status === "cancelled") return { error: "Đơn đã hủy." };

  const patch: { status: string; amount_paid?: number } = { status: delivered ? "delivered" : "ready" };
  if (delivered && collectAll && order.amount_paid < order.total) patch.amount_paid = order.total;

  const { data, error } = await createAdminClient()
    .from("orders")
    .update(patch)
    .eq("id", orderId)
    .eq("trip_id", tripId)
    .neq("status", "cancelled") // nếu giữa chừng đơn bị hủy thì không đổi nữa
    .select("id");
  if (error || !data || data.length === 0) return { error: "Không lưu được, bạn thử lại nhé." };

  revalidatePath(`/quan-ly/chuyen/${tripId}/giao`);
  return {};
}
