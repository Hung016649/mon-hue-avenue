"use server";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSessionClient } from "@/lib/supabase/server";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Vui lòng nhập email và mật khẩu." };

  // Đăng nhập với Supabase; thành công thì Supabase ghi cookie phiên (giống session của PHP)
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    if (error?.status === 429) return { error: "Bạn thử quá nhiều lần, vui lòng đợi một lúc rồi thử lại." };
    // Một thông báo chung cho cả "sai email" và "sai mật khẩu", không tiết lộ email nào tồn tại
    return { error: "Email hoặc mật khẩu chưa đúng." };
  }

  // Đăng nhập đúng nhưng phải có trong bảng admins mới được vào
  const { data: adminRow } = await createAdminClient()
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!adminRow) {
    await supabase.auth.signOut();
    return { error: "Tài khoản này không có quyền quản lý." };
  }

  redirect("/quan-ly");
}
