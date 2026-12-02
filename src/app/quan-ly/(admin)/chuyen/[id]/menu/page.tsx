import Link from "next/link";
import { notFound } from "next/navigation";
import { ShopHeader } from "@/components/shop-header";
import { TripStatusBadge } from "@/components/status-badge";
import { TripNav } from "@/components/trip-nav";
import { getTripById, getTripItems } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { formatDay, formatDeadline, formatVnd } from "@/lib/format";
import { getShopSettings } from "@/lib/shop";
import { ActiveToggle } from "./active-toggle";

// Màn admin 7: menu của chuyến
export default async function TripMenuPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const trip = await getTripById(id);
  if (!trip) notFound();

  const [shop, items] = await Promise.all([getShopSettings(), getTripItems(trip.id)]);
  const closed = trip.status === "closed";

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
          </p>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Menu chuyến này</h2>
          <span className="text-sm text-ink-muted">{items.length} món</span>
        </div>

        {closed && (
          <p className="rounded-2xl bg-contact-bg p-3 text-sm text-warn">
            Chuyến đã đóng nên menu chỉ để xem. Cần mở lại chuyến trước khi sửa.
          </p>
        )}

        {items.length === 0 ? (
          <p className="rounded-2xl bg-primary-soft p-4 text-ink-muted">Chuyến này chưa có món nào.</p>
        ) : (
          <ul className="space-y-3">
            {items.map((i) => (
              <li key={i.id} className="flex items-center gap-3 rounded-2xl border border-line p-3">
                {/* Chạm vào món để sửa giá, ảnh, mô tả */}
                <Link
                  href={closed ? "#" : `/quan-ly/chuyen/${trip.id}/menu/${i.id}/sua`}
                  aria-disabled={closed}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  {i.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={i.image_url} alt="" className="h-[72px] w-[72px] shrink-0 rounded-xl object-cover" />
                  ) : (
                    <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-xl bg-primary-soft text-xs text-ink-muted">
                      Ảnh món
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold">{i.name}</p>
                    <p className="text-sm">
                      {formatVnd(i.price)} / {i.unit}
                    </p>
                    <p className="text-sm text-ink-muted">Vốn dự kiến {formatVnd(i.cost_price)}</p>
                  </div>
                </Link>
                <ActiveToggle tripId={trip.id} itemId={i.id} active={i.is_active} disabled={closed} />
              </li>
            ))}
          </ul>
        )}

        {!closed && (
          <Link
            href={`/quan-ly/chuyen/${trip.id}/menu/moi`}
            className="flex min-h-[52px] items-center justify-center rounded-2xl bg-primary font-bold text-white"
          >
            Thêm món
          </Link>
        )}

        <p className="text-sm text-ink-muted">
          Chạm vào món để sửa giá, ảnh, mô tả. Tắt công tắc để ẩn món khỏi trang đặt hàng của khách. Đổi giá chỉ áp dụng
          cho đơn đặt sau, đơn cũ giữ giá lúc đặt.
        </p>
      </div>
      <TripNav tripId={trip.id} active="menu" />
    </main>
  );
}
