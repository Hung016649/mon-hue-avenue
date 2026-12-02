import Link from "next/link";
import { redirect } from "next/navigation";
import { ShopHeader } from "@/components/shop-header";
import { formatDay, formatDeadline } from "@/lib/format";
import { getShopSettings } from "@/lib/shop";
import { getOrderableTrips } from "@/lib/trips";

// Luôn đọc database mỗi lần mở trang (không dựng sẵn lúc build)
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const trips = await getOrderableTrips();

  // Đúng 1 chuyến đang mở: chuyển thẳng sang trang đặt hàng
  if (trips.length === 1) redirect(`/chuyen/${trips[0].slug}`);

  const shop = await getShopSettings();

  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} subtitle="Đồ Huế xách tay về Sài Gòn" />
      {trips.length === 0 ? (
        <p className="mx-4 rounded-2xl bg-primary-soft p-4 text-ink">Chưa có chuyến nào đang mở.</p>
      ) : (
        <ul className="mx-4 space-y-3">
          {trips.map((trip) => (
            <li key={trip.id}>
              <Link
                href={`/chuyen/${trip.slug}`}
                className="block min-h-[44px] rounded-2xl border border-line p-4 active:bg-primary-soft"
              >
                <span className="block font-semibold">{trip.name}</span>
                <span className="block text-sm text-ink-muted">
                  Chốt đơn {formatDeadline(trip.closes_at)} · Giao {formatDay(trip.delivery_date)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
