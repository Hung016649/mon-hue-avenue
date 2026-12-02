import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ShopHeader } from "@/components/shop-header";
import { getTripById, getTripItems } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { getShopSettings } from "@/lib/shop";
import { OrderEditor } from "../order-editor";

// Thêm đơn thủ công: khách đặt qua Zalo/điện thoại, admin nhập hộ
export default async function NewManualOrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const trip = await getTripById(id);
  if (!trip) notFound();
  if (trip.status === "closed") redirect(`/quan-ly/chuyen/${trip.id}/don`);

  const [shop, tripItems] = await Promise.all([getShopSettings(), getTripItems(trip.id)]);
  const items = tripItems.filter((i) => i.is_active).map((i) => ({ id: i.id, name: i.name, unit: i.unit, price: i.price, active: true }));

  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-4 px-4">
        <Link href={`/quan-ly/chuyen/${trip.id}/don`} className="inline-flex min-h-[44px] items-center font-medium text-primary">
          ← Danh sách đơn
        </Link>
        <h1 className="text-xl font-bold">Thêm đơn thủ công</h1>
        <p className="text-sm text-ink-muted">Dùng khi khách đặt qua Zalo hoặc điện thoại. Đơn được đánh dấu “Thêm thủ công”.</p>
        {items.length === 0 ? (
          <p className="rounded-2xl bg-contact-bg p-4 text-warn">Chuyến chưa có món nào đang bán. Thêm món ở mục Menu trước.</p>
        ) : (
          <OrderEditor
            mode="create"
            tripId={trip.id}
            items={items}
            initial={{ name: "", phone: "", room: "", note: "", status: "received", amountPaid: "0", cart: {} }}
          />
        )}
      </div>
    </main>
  );
}
