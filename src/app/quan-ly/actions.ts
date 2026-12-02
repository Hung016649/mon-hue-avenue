"use server";
import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase/server";

// Đăng xuất: xóa phiên (cookie) rồi về trang đăng nhập
export async function logout() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/quan-ly/dang-nhap");
}
