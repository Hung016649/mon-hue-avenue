import "server-only"; // import file này từ code trình duyệt sẽ báo lỗi build, tránh lộ service key
import { createClient } from "@supabase/supabase-js";

/**
 * Client Supabase dùng SERVICE KEY: bỏ qua RLS, có toàn quyền với database.
 * Chỉ dùng trong Server Action / Route Handler (code chạy trên server).
 * Tương tự việc PHP/Java backend dùng tài khoản DB root: không bao giờ đưa xuống client.
 * Mọi thao tác của khách (đặt, xem, sửa, hủy, tra cứu) sẽ đi qua client này,
 * kèm kiểm tra token / hạn chốt / điều kiện sửa ở server.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY trong .env.local");
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
