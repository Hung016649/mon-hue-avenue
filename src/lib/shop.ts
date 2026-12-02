import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ShopSettings } from "@/lib/types";

/** Đọc cấu hình shop (bảng shop_settings luôn có đúng 1 dòng). Tên, SĐT, Zalo không ghi cứng trong code. */
export async function getShopSettings(): Promise<ShopSettings> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("shop_settings").select("*").eq("id", 1).single();
  if (error) throw new Error("Không đọc được cấu hình shop: " + error.message);
  return data as ShopSettings;
}
