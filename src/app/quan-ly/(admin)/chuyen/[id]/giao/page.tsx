import { notFound } from "next/navigation";
import { Badge } from "@/components/status-badge";
import { ShopHeader } from "@/components/shop-header";
import { TripHeader } from "@/components/trip-header";
import { TripNav } from "@/components/trip-nav";
import { getTripOrders } from "@/lib/admin-orders";
import { getTripById } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { formatDay, formatVnd } from "@/lib/format";
import { paymentStatus } from "@/lib/order-labels";
import { formatPhone } from "@/lib/phone";
import { getShopSettings } from "@/lib/shop";
import { DeliveredCheck } from "./delivered-check";

// Màn admin 9: Danh sách giao, sắp theo số phòng (không tính đơn đã hủy)
export default async function DeliveryListPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const trip = await getTripById(id);
  if (!trip) notFound();

  const [shop, orders] = await Promise.all([getShopSettings(), getTripOrders(trip.id)]);
  const closed = trip.status === "closed";

  // Sắp theo số phòng; numeric để "A2" đứng trước "A10"
  const list = orders
    .filter((o) => o.status !== "cancelled")
    .sort((a, b) => a.room.localeCompare(b.room, "vi", { numeric: true, sensitivity: "base" }));
  const remainingOf = (o: (typeof list)[number]) => Math.max(0, o.total - o.amount_paid);
  const toCollect = list.reduce((sum, o) => sum + remainingOf(o), 0);
  const owingCount = list.filter((o) => remainingOf(o) > 0).length;

  return (
    <main className="pb-24">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-4 px-4">
        <TripHeader trip={trip} />

        <div>
          <h2 className="text-lg font-bold">Danh sách giao</h2>
          <p className="text-sm text-ink-muted">Sắp theo số phòng</p>
        </div>

        <div className="rounded-2xl bg-primary-soft p-4">
          <p className="text-sm text-ink-muted">Cần thu khi giao</p>
          <p className="text-2xl font-bold text-primary">{formatVnd(toCollect)}</p>
          <p className="mt-1 text-sm text-ink-muted">
            {owingCount} khách còn thiếu tiền · {list.length} đơn
            {trip.delivery_date ? ` · giao ${formatDay(trip.delivery_date)}` : ""}
          </p>
        </div>

        {closed && (
          <p className="rounded-2xl bg-contact-bg p-3 text-sm text-warn">
            Chuyến đã đóng nên danh sách chỉ để xem. Cần mở lại chuyến trước khi tick.
          </p>
        )}

        {list.length === 0 ? (
          <p className="rounded-2xl bg-primary-soft p-4 text-ink-muted">Chưa có đơn nào để giao.</p>
        ) : (
          <ul className="space-y-3">
            {list.map((o) => {
              const pay = paymentStatus(o.amount_paid, o.total);
              const remaining = remainingOf(o);
              return (
                <li key={o.id} className="flex items-start gap-3 rounded-2xl border border-line p-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-lg font-bold">{o.room}</span>
                      <span className="font-semibold">{o.customer_name}</span>
                    </div>
                    <div className="mt-1">
                      {pay === "unpaid" ? (
                        <Badge tone="peach">Chưa trả</Badge>
                      ) : pay === "deposit" ? (
                        <Badge tone="outline">Đã cọc</Badge>
                      ) : (
                        <Badge tone="green">Đã trả đủ</Badge>
                      )}
                    </div>
                    {/* Món dùng tên ngắn nếu có (chỗ hẹp), không có thì tên đầy đủ */}
                    <p className="mt-2 text-sm text-ink-muted">
                      {o.lines.map((l) => `${l.short_name || l.name} ×${l.quantity}`).join(" · ")}
                    </p>
                    <p className="mt-1 font-bold">
                      {remaining > 0 ? `Cần thu ${formatVnd(remaining)}` : `Đã trả đủ ${formatVnd(o.amount_paid)}`}
                    </p>
                    <a
                      href={`tel:${o.phone}`}
                      className="mt-1 inline-flex min-h-[44px] items-center font-semibold text-primary underline"
                    >
                      {formatPhone(o.phone)}
                    </a>
                  </div>
                  <DeliveredCheck
                    tripId={trip.id}
                    orderId={o.id}
                    customerName={o.customer_name}
                    delivered={o.status === "delivered"}
                    remaining={remaining}
                    disabled={closed}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <TripNav tripId={trip.id} active="deliver" />
    </main>
  );
}
