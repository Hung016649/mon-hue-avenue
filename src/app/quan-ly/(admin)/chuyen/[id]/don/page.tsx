import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/copy-button";
import { ShopHeader } from "@/components/shop-header";
import { Badge, TripStatusBadge } from "@/components/status-badge";
import { TripNav } from "@/components/trip-nav";
import { getTripById } from "@/lib/admin-trips";
import { getTripOrders, type AdminOrder } from "@/lib/admin-orders";
import { requireAdmin } from "@/lib/auth";
import { formatDay, formatDeadline, formatVnd } from "@/lib/format";
import { ORDER_STATUS_TEXT, paymentStatus } from "@/lib/order-labels";
import { formatPhone } from "@/lib/phone";
import { getShopSettings } from "@/lib/shop";
import { BulkStatus } from "./bulk-status";

// Bộ lọc qua ?loc=... trên đường dẫn (server render, không cần JavaScript)
const FILTERS = [
  { key: "", label: "Tất cả" },
  { key: "chua-tra", label: "Chưa trả" },
  { key: "da-coc", label: "Đã cọc" },
  { key: "da-tra-du", label: "Đã trả đủ" },
  { key: "da-huy", label: "Đã hủy" },
] as const;

function matches(order: AdminOrder, loc: string): boolean {
  if (loc === "da-huy") return order.status === "cancelled";
  if (loc === "") return true;
  if (order.status === "cancelled") return false; // lọc theo thanh toán không gồm đơn hủy
  const p = paymentStatus(order.amount_paid, order.total);
  return (loc === "chua-tra" && p === "unpaid") || (loc === "da-coc" && p === "deposit") || (loc === "da-tra-du" && p === "paid");
}

// Màn admin 5: danh sách đơn của chuyến
export default async function TripOrdersPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ loc?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { loc: locRaw } = await searchParams;
  const loc = FILTERS.some((f) => f.key === locRaw) ? (locRaw ?? "") : "";
  const trip = await getTripById(id);
  if (!trip) notFound();

  const [shop, orders] = await Promise.all([getShopSettings(), getTripOrders(trip.id)]);
  const active = orders.filter((o) => o.status !== "cancelled"); // đơn hủy không tính tiền
  const revenue = active.reduce((sum, o) => sum + o.total, 0);
  const collected = active.reduce((sum, o) => sum + o.amount_paid, 0);
  const closed = trip.status === "closed";
  const base = `/quan-ly/chuyen/${trip.id}/don`;
  const visible = orders.filter((o) => matches(o, loc));

  return (
    <main className="pb-24">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-4 px-4">
        <Link href="/quan-ly" className="inline-flex min-h-[44px] items-center font-medium text-primary">
          ← Danh sách chuyến
        </Link>

        <div>
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-xl font-bold">{trip.name}</h1>
            <TripStatusBadge trip={trip} />
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            Chốt {formatDeadline(trip.closes_at)}
            {trip.delivery_date ? ` · Giao ${formatDay(trip.delivery_date)}` : ""}
            {!closed && (
              <>
                {" · "}
                <Link href={`/quan-ly/chuyen/${trip.id}/sua`} className="font-medium text-primary underline">
                  Sửa chuyến
                </Link>
              </>
            )}
          </p>
        </div>

        {trip.status === "draft" && (
          <p className="rounded-2xl bg-contact-bg p-3 text-sm text-warn">
            Chuyến đang ở dạng nháp, khách chưa thấy. Bấm “Sửa chuyến” rồi “Lưu và mở đặt hàng” khi sẵn sàng.
          </p>
        )}
        {closed && (
          <p className="rounded-2xl bg-contact-bg p-3 text-sm text-warn">
            Chuyến đã đóng nên đơn chỉ để xem. Cần mở lại chuyến trước khi sửa.
          </p>
        )}

        <dl className="grid grid-cols-3 gap-2 rounded-2xl bg-primary-soft p-3 text-sm">
          <div>
            <dt className="text-ink-muted">Đơn</dt>
            <dd className="font-semibold">{active.length}</dd>
          </div>
          <div>
            <dt className="text-ink-muted">Doanh thu</dt>
            <dd className="font-semibold">{formatVnd(revenue)}</dd>
          </div>
          <div>
            <dt className="text-ink-muted">Đã thu</dt>
            <dd className="font-semibold">{formatVnd(collected)}</dd>
          </div>
        </dl>

        <div className="flex gap-3">
          {!closed && (
            <Link
              href={`${base}/moi`}
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-primary px-2 text-center text-sm font-bold text-white"
            >
              Thêm đơn thủ công
            </Link>
          )}
          {trip.status !== "draft" && (
            <div className="flex flex-1 [&>button]:w-full">
              <CopyButton path={`/chuyen/${trip.slug}`} label="Sao chép link gửi khách" />
            </div>
          )}
        </div>

        {!closed && <BulkStatus tripId={trip.id} activeCount={active.length} />}

        {/* Bộ lọc: xuống dòng thay vì thanh cuộn ngang */}
        <nav aria-label="Lọc đơn" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const count = orders.filter((o) => matches(o, f.key)).length;
            const on = f.key === loc;
            return (
              <Link
                key={f.key}
                href={f.key ? `${base}?loc=${f.key}` : base}
                aria-current={on ? "true" : undefined}
                className={`flex min-h-[44px] items-center rounded-xl border px-3 text-sm font-semibold ${
                  on ? "border-primary bg-primary text-white" : "border-line"
                }`}
              >
                {f.label} ({count})
              </Link>
            );
          })}
        </nav>

        {visible.length === 0 ? (
          <p className="rounded-2xl bg-primary-soft p-4 text-ink-muted">
            {orders.length === 0 ? "Chưa có đơn nào." : "Không có đơn nào trong mục này."}
          </p>
        ) : (
          <ul className="space-y-3">
            {visible.map((o) => {
              const pay = paymentStatus(o.amount_paid, o.total);
              return (
                <li key={o.id}>
                  <Link href={`${base}/${o.id}`} className="block rounded-2xl border border-line p-3 active:bg-primary-soft">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-primary">{o.code}</p>
                        <p className="font-bold">{o.customer_name}</p>
                      </div>
                      <p className={`shrink-0 font-bold ${o.status === "cancelled" ? "text-ink-muted line-through" : ""}`}>
                        {formatVnd(o.total)}
                      </p>
                    </div>
                    <p className="mt-1 text-sm text-ink-muted">
                      Phòng {o.room} · {formatPhone(o.phone)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge>{ORDER_STATUS_TEXT[o.status]}</Badge>
                      {o.status !== "cancelled" &&
                        (pay === "unpaid" ? (
                          <Badge tone="peach">Chưa trả</Badge>
                        ) : pay === "deposit" ? (
                          <Badge tone="outline">Đã cọc {formatVnd(o.amount_paid)}</Badge>
                        ) : (
                          <Badge tone="green">Đã trả đủ</Badge>
                        ))}
                      {o.source === "manual" && <Badge>Thêm thủ công</Badge>}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <TripNav tripId={trip.id} active="orders" />
    </main>
  );
}
