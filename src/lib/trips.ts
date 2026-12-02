import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Item, Trip } from "@/lib/types";

/**
 * Khách đặt được khi chuyến đang `open` VÀ chưa quá hạn chốt.
 * "Đã chốt" không lưu trong DB, luôn suy ra từ closes_at (không cần job chạy nền).
 */
export function isTripOrderable(trip: Pick<Trip, "status" | "closes_at">, now: Date = new Date()): boolean {
  return trip.status === "open" && new Date(trip.closes_at).getTime() > now.getTime();
}

/** Các chuyến khách đang đặt được, chuyến chốt sớm nhất đứng trước */
export async function getOrderableTrips(): Promise<Trip[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .eq("status", "open")
    .gt("closes_at", new Date().toISOString())
    .order("closes_at", { ascending: true });
  if (error) throw new Error("Không đọc được danh sách chuyến: " + error.message);
  return data as Trip[];
}

export async function getTripBySlug(slug: string): Promise<Trip | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("trips").select("*").eq("slug", slug).maybeSingle();
  if (error) throw new Error("Không đọc được chuyến: " + error.message);
  return data as Trip | null;
}

/** Món đang bán của chuyến, theo thứ tự hiển thị */
export async function getActiveItems(tripId: string): Promise<Item[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("trip_id", tripId)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error) throw new Error("Không đọc được menu: " + error.message);
  return data as Item[];
}
