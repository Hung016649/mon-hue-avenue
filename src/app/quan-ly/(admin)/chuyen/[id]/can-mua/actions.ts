"use server";
// Tick "đã mua" ở màn Cần mua. Đây chỉ là checklist riêng theo từng món (cột items.purchased),
// KHÔNG tự đổi trạng thái đơn (mục 6 đặc tả).

import { revalidatePath } from "next/cache";
import { getTripById } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function setItemPurchased(tripId: string, itemId: string, purchased: boolean): Promise<{ error?: string }> {
  await requireAdmin();
  const trip = await getTripById(tripId);
  if (!trip) return { error: "Không tìm thấy chuyến." };
  if (trip.status === "closed") return { error: "Chuyến đã đóng, cần mở lại chuyến trước khi sửa." };

  const { data, error } = await createAdminClient()
    .from("items")
    .update({ purchased })
    .eq("id", itemId)
    .eq("trip_id", tripId) // món phải thuộc đúng chuyến
    .select("id");
  if (error || !data || data.length === 0) return { error: "Không lưu được, bạn thử lại nhé." };

  revalidatePath(`/quan-ly/chuyen/${tripId}/can-mua`);
  return {};
}
