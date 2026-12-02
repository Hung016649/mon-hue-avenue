import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSessionClient } from "@/lib/supabase/server";

export type AdminUser = { id: string; email: string };

/**
 * Trả về admin đang đăng nhập, hoặc null.
 * "Đã đăng nhập" CHƯA đủ: user phải có trong bảng `admins` (quyền admin kiểm ở server, mục 8 đặc tả).
 * cache(): trong cùng một request, gọi nhiều lần (layout + trang) chỉ hỏi database một lần.
 */
export const getAdminUser = cache(async (): Promise<AdminUser | null> => {
  const supabase = await createSessionClient();
  // getUser() xác thực token với Supabase (an toàn), khác getSession() chỉ đọc cookie
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return null;

  const { data: row } = await createAdminClient()
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!row) return null;

  return { id: user.id, email: user.email ?? "" };
});

/** Dùng ở đầu MỌI trang /quan-ly và MỌI Server Action sửa dữ liệu: không phải admin thì đưa về trang đăng nhập */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdminUser();
  if (!admin) redirect("/quan-ly/dang-nhap");
  return admin;
}
