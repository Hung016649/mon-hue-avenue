import { notFound } from "next/navigation";
import { ShopHeader } from "@/components/shop-header";
import { TripHeader } from "@/components/trip-header";
import { TripNav } from "@/components/trip-nav";
import { getTripOrders } from "@/lib/admin-orders";
import { getTripById, getTripItems } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { formatVnd } from "@/lib/format";
import { getShopSettings } from "@/lib/shop";
import { PurchasedCheck } from "./purchased-check";

// Màn admin 8: Cần mua ở Huế = cộng dồn số lượng từng món từ tất cả đơn (không tính đơn đã hủy)
export default async function ShoppingListPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const trip = await getTripById(id);
  if (!trip) notFound();

  const [shop, items, orders] = await Promise.all([getShopSettings(), getTripItems(trip.id), getTripOrders(trip.id)]);
  const active = orders.filter((o) => o.status !== "cancelled");
  const closed = trip.status === "closed";

  // Với mỗi món: ai đặt bao nhiêu (tên ĐẦY ĐỦ của khách, không cắt rút gọn), tổng số lượng, vốn dự kiến
  const rows = items
    .map((item) => {
      const buyers = active.flatMap((o) =>
        o.lines.filter((l) => l.item_id === item.id).map((l) => ({ orderId: o.id, name: o.customer_name, qty: l.quantity })),
      );
      const qty = buyers.reduce((sum, b) => sum + b.qty, 0);
      return { item, buyers, qty, cost: qty * item.cost_price };
    })
    .filter((r) => r.qty > 0);
  const totalCost = rows.reduce((sum, r) => sum + r.cost, 0);

  return (
    <main className="pb-24">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-4 px-4">
        <TripHeader trip={trip} />

        <div>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Cần mua ở Huế</h2>
            <span className="text-sm text-ink-muted">{active.length} đơn</span>
          </div>
          <p className="text-sm text-ink-muted">Cộng dồn từ tất cả đơn. Tick khi đã mua xong.</p>
        </div>

        {closed && (
          <p className="rounded-2xl bg-contact-bg p-3 text-sm text-warn">
            Chuyến đã đóng nên danh sách chỉ để xem. Cần mở lại chuyến trước khi tick.
          </p>
        )}

        {rows.length === 0 ? (
          <p className="rounded-2xl bg-primary-soft p-4 text-ink-muted">Chưa có món nào cần mua (chưa có đơn).</p>
        ) : (
          <ul className="space-y-3">
            {rows.map(({ item, buyers, qty, cost }) => (
              <li key={item.id} className="flex items-start gap-3 rounded-2xl border border-line p-3">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{item.name}</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {buyers.map((b, idx) => (
                      <span key={b.orderId + idx}>
                        {idx > 0 && " · "}
                        {b.name} {b.qty}
                      </span>
                    ))}
                  </p>
                  <p className="mt-2">
                    <span className="text-lg font-bold text-primary">
                      {qty} {item.unit}
                    </span>
                    <span className="ml-3 text-sm text-ink-muted">Vốn {formatVnd(cost)}</span>
                  </p>
                </div>
                <PurchasedCheck tripId={trip.id} itemId={item.id} itemName={item.name} purchased={item.purchased} disabled={closed} />
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between rounded-2xl bg-primary-soft p-3">
          <span className="font-semibold">Tổng vốn dự kiến</span>
          <span className="text-lg font-bold text-primary">{formatVnd(totalCost)}</span>
        </div>
        <p className="text-sm text-ink-muted">
          Giá vốn dự kiến nhập ở mục Menu. Chi phí thật ghi ở mục Lãi lỗ. Ô tick chỉ là danh sách việc cần làm, không đổi
          trạng thái đơn.
        </p>
      </div>
      <TripNav tripId={trip.id} active="buy" />
    </main>
  );
}
