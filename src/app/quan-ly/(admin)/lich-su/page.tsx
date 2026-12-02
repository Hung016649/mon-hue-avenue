import Link from "next/link";
import { ShopHeader } from "@/components/shop-header";
import { getClosedTrips, getTripSummaries } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { getShopSettings } from "@/lib/shop";
import { TripCard } from "../trip-card";

// Lịch sử: tất cả chuyến đã đóng
export default async function HistoryPage() {
  await requireAdmin();

  const [shop, trips] = await Promise.all([getShopSettings(), getClosedTrips()]);
  const summaries = await getTripSummaries(trips.map((t) => t.id));
  const empty = { orderCount: 0, revenue: 0, expenses: 0, profit: 0 };

  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-4 px-4">
        <Link href="/quan-ly" className="inline-flex min-h-[44px] items-center font-medium text-primary">
          ← Danh sách chuyến
        </Link>
        <h1 className="text-xl font-bold">Lịch sử chuyến</h1>
        {trips.length === 0 ? (
          <p className="rounded-2xl bg-primary-soft p-4 text-ink-muted">Chưa có chuyến nào đã đóng.</p>
        ) : (
          <div className="space-y-3">
            {trips.map((t) => (
              <TripCard key={t.id} trip={t} summary={summaries.get(t.id) ?? empty} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
