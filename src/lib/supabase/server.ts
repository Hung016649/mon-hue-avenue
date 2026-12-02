import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Client Supabase "theo người đăng nhập": dùng anon key + cookie đăng nhập.
 * Dùng cho phần đăng nhập admin (đọc xem ai đang đăng nhập).
 * Cookie ở đây giống session của PHP: trình duyệt giữ, server đọc lại mỗi request.
 * Lưu ý: sau khi biết user là ai, vẫn phải kiểm tra bảng `admins` (làm ở bước đăng nhập admin).
 */
export async function createSessionClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error("Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc NEXT_PUBLIC_SUPABASE_ANON_KEY trong .env.local");
  }
  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Component không được ghi cookie; bỏ qua (middleware sẽ làm ở bước đăng nhập admin)
        }
      },
    },
  });
}
