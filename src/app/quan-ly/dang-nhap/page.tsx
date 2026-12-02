import { redirect } from "next/navigation";
import { ShopHeader } from "@/components/shop-header";
import { getAdminUser } from "@/lib/auth";
import { getShopSettings } from "@/lib/shop";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

// Màn admin 1: đăng nhập. Không có đăng ký; tài khoản do chủ dự án tạo tay trong Supabase.
export default async function AdminLoginPage() {
  // Đã đăng nhập đúng quyền rồi thì vào thẳng trang quản lý
  if (await getAdminUser()) redirect("/quan-ly");

  const shop = await getShopSettings();
  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến hàng" />
      <div className="px-4">
        <h1 className="mb-4 text-xl font-bold">Đăng nhập</h1>
        <LoginForm />
        <p className="mt-4 text-sm text-ink-muted">
          Trang này chỉ dành cho chủ shop. Tài khoản do người quản trị hệ thống tạo sẵn, không có đăng ký mới.
        </p>
      </div>
    </main>
  );
}
