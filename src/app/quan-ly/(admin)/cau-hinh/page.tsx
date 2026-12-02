import Link from "next/link";
import { ShopHeader } from "@/components/shop-header";
import { requireAdmin } from "@/lib/auth";
import { getShopSettings } from "@/lib/shop";
import { logout } from "../../actions";
import { SettingsForm } from "./settings-form";

// Màn admin 4: cấu hình shop
export default async function SettingsPage() {
  const admin = await requireAdmin();
  const shop = await getShopSettings();

  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-4 px-4">
        <Link href="/quan-ly" className="inline-flex min-h-[44px] items-center font-medium text-primary">
          ← Danh sách chuyến
        </Link>
        <h1 className="text-xl font-bold">Cấu hình shop</h1>
        <SettingsForm initial={shop} />

        <section className="space-y-3 border-t border-line pt-4">
          <h2 className="text-lg font-bold">Tài khoản</h2>
          <p className="text-sm text-ink-muted">
            Đang đăng nhập: <span className="font-semibold text-ink">{admin.email}</span>
          </p>
          <form action={logout}>
            <button type="submit" className="min-h-[52px] w-full rounded-2xl border border-danger font-bold text-danger">
              Đăng xuất
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
