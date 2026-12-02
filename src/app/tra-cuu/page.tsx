import { ShopHeader } from "@/components/shop-header";
import { getShopSettings } from "@/lib/shop";
import { LookupForm } from "./lookup-form";

export const dynamic = "force-dynamic";

// Màn 6: tra cứu đơn cho khách mất link
export default async function LookupPage() {
  const shop = await getShopSettings();
  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} />
      <div className="px-4">
        <h1 className="text-xl font-bold">Tra cứu đơn</h1>
        <p className="mb-4 mt-1 text-ink-muted">
          Nhập số điện thoại đã đặt hàng và mã đơn (có trong màn hình xác nhận, dạng HUE-0142) để xem đơn.
        </p>
        <LookupForm contactName={shop.contact_name || shop.shop_name} zaloUrl={shop.zalo_url} />
      </div>
    </main>
  );
}
