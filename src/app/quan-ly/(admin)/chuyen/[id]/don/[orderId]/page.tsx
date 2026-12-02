import Link from "next/link";
import { notFound } from "next/navigation";
import { ShopHeader } from "@/components/shop-header";
import { Badge } from "@/components/status-badge";
import { getTripById, getTripItems } from "@/lib/admin-trips";
import { getTripOrder } from "@/lib/admin-orders";
import { requireAdmin } from "@/lib/auth";
import { formatVnd } from "@/lib/format";
import { ORDER_STATUS_TEXT } from "@/lib/order-labels";
import { getShopSettings } from "@/lib/shop";
import { CancelAdminButton } from "../cancel-admin-button";
import { OrderEditor, type EditorItem } from "../order-editor";

// Màn admin 6: chi tiết đơn (admin sửa)
export default async function AdminOrderPage({ params }: { params: Promise<{ id: string; orderId: string }> }) {
  await requireAdmin();
  const { id, orderId } = await params;
  const trip = await getTripById(id);
  if (!trip) notFound();
  const order = await getTripOrder(trip.id, orderId);
  if (!order) notFound();

  const [shop, tripItems] = await Promise.all([getShopSettings(), getTripItems(trip.id)]);
  const closed = trip.status === "closed";

  // Món cho phép chọn: món đang bán + món đã có trong đơn (kể cả món đã ẩn).
  // Món đã đặt giữ giá lúc đặt; món chưa đặt lấy giá hiện tại.
  const priceInOrder = new Map(order.lines.map((l) => [l.item_id, l.unit_price]));
  const items: EditorItem[] = tripItems
    .filter((i) => i.is_active || priceInOrder.has(i.id))
    .map((i) => ({ id: i.id, name: i.name, unit: i.unit, price: priceInOrder.get(i.id) ?? i.price, active: i.is_active }));

  const back = `/quan-ly/chuyen/${trip.id}/don`;
  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-4 px-4">
        <Link href={back} className="inline-flex min-h-[44px] items-center font-medium text-primary">
          ← Danh sách đơn
        </Link>

        <div>
          <h1 className="text-xl font-bold">Đơn {order.code}</h1>
          <p className="mt-1 text-sm text-ink-muted">{trip.name}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge>{order.source === "manual" ? "Thêm thủ công" : "Khách đặt qua web"}</Badge>
            <Badge>{ORDER_STATUS_TEXT[order.status]}</Badge>
            <Link href={`/don/${order.token}`} className="text-sm font-medium text-primary underline">
              Xem trang khách
            </Link>
          </div>
        </div>

        {closed ? (
          <>
            <p className="rounded-2xl bg-contact-bg p-3 text-sm text-warn">
              Chuyến đã đóng nên đơn chỉ để xem. Cần mở lại chuyến trước khi sửa.
            </p>
            <ReadOnly order={order} />
          </>
        ) : (
          <>
            <OrderEditor
              mode="edit"
              tripId={trip.id}
              orderId={order.id}
              items={items}
              initial={{
                name: order.customer_name,
                phone: order.phone,
                room: order.room,
                note: order.note ?? "",
                status: order.status,
                amountPaid: String(order.amount_paid),
                cart: Object.fromEntries(order.lines.map((l) => [l.item_id, l.quantity])),
              }}
            />
            {order.status !== "cancelled" && <CancelAdminButton tripId={trip.id} orderId={order.id} />}
            <p className="text-sm text-ink-muted">
              Admin sửa được đơn sau hạn chốt. Chuyến đã đóng thì phải mở lại trước khi sửa.
            </p>
          </>
        )}
      </div>
    </main>
  );
}

// Chuyến đã đóng: chỉ xem
function ReadOnly({ order }: { order: NonNullable<Awaited<ReturnType<typeof getTripOrder>>> }) {
  return (
    <section className="space-y-3 rounded-2xl border border-line p-3">
      <p>
        <span className="text-ink-muted">Khách: </span>
        <span className="font-semibold">{order.customer_name}</span> · {order.phone} · Phòng {order.room}
      </p>
      {order.note && <p className="text-sm">{order.note}</p>}
      <ul className="divide-y divide-line">
        {order.lines.map((l) => (
          <li key={l.item_id} className="flex justify-between gap-3 py-2">
            <span>
              {l.name} × {l.quantity} {l.unit}
            </span>
            <span className="font-medium">{formatVnd(l.quantity * l.unit_price)}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between text-lg font-bold">
        <span>Tổng cộng</span>
        <span>{formatVnd(order.total)}</span>
      </p>
      <p className="text-sm text-ink-muted">Đã trả {formatVnd(order.amount_paid)}</p>
    </section>
  );
}
