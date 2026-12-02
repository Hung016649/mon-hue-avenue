import Link from "next/link";
import { ShopHeader } from "@/components/shop-header";
import { getActiveAndDraftTrips, getClosedTrips, getTripSummaries } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { getShopSettings } from "@/lib/shop";
import { TripCard } from "./trip-card";

// Màn admin 2: danh sách chuyến
export default async function ManageHomePage() {
  await requireAdmin();

  const [shop, active, closed] = await Promise.all([getShopSettings(), getActiveAndDraftTrips(), getClosedTrips(5)]);
  const summaries = await getTripSummaries([...active, ...closed].map((t) => t.id));
  const empty = { orderCount: 0, revenue: 0, expenses: 0, profit: 0 };

  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-6 px-4">
        <Link
          href="/quan-ly/chuyen/moi"
          className="flex min-h-[52px] items-center justify-center rounded-2xl bg-primary font-bold text-white"
        >
          Tạo chuyến mới
        </Link>

        <section>
          <h2 className="mb-2 text-lg font-bold">Chuyến đang mở</h2>
          {active.length === 0 ? (
            <p className="rounded-2xl bg-primary-soft p-4 text-ink-muted">Chưa có chuyến nào đang mở hoặc nháp.</p>
          ) : (
            <div className="space-y-3">
              {active.map((t) => (
                <TripCard key={t.id} trip={t} summary={summaries.get(t.id) ?? empty} />
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-2 text-lg font-bold">Chuyến gần đây</h2>
          {closed.length === 0 ? (
            <p className="rounded-2xl bg-primary-soft p-4 text-ink-muted">Chưa có chuyến nào đã đóng.</p>
          ) : (
            <div className="space-y-3">
              {closed.map((t) => (
                <TripCard key={t.id} trip={t} summary={summaries.get(t.id) ?? empty} />
              ))}
              <Link
                href="/quan-ly/lich-su"
                className="flex min-h-[48px] items-center justify-center font-semibold text-primary underline"
              >
                Xem tất cả lịch sử
              </Link>
            </div>
          )}
        </section>

        <Link
          href="/quan-ly/cau-hinh"
          className="flex min-h-[52px] items-center justify-center rounded-2xl border border-primary font-bold text-primary"
        >
          Cấu hình shop
        </Link>
      </div>
    </main>
  );
}
