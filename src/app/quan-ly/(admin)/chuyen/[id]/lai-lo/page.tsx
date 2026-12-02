import Link from "next/link";
import { notFound } from "next/navigation";
import { ShopHeader } from "@/components/shop-header";
import { TripHeader } from "@/components/trip-header";
import { TripNav } from "@/components/trip-nav";
import { getTripOrders } from "@/lib/admin-orders";
import { getTripById, getTripCounts, getTripExpenses, getTripItems } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { EXPENSE_CATEGORY_TEXT } from "@/lib/expense-labels";
import { formatPercent, formatVnd } from "@/lib/format";
import { getShopSettings } from "@/lib/shop";
import { DeleteTripSection } from "./delete-trip-section";
import { TripStatusBox } from "./trip-status-box";

// Màn admin 10: chi phí, lãi lỗ, đóng chuyến
export default async function ProfitPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const trip = await getTripById(id);
  if (!trip) notFound();

  const [shop, items, orders, expenses, counts] = await Promise.all([
    getShopSettings(),
    getTripItems(trip.id),
    getTripOrders(trip.id),
    getTripExpenses(trip.id),
    getTripCounts(trip.id),
  ]);
  const closed = trip.status === "closed";
  const active = orders.filter((o) => o.status !== "cancelled"); // đơn hủy không tính doanh thu

  // Tổng: lãi = doanh thu − chi phí (chi phí THẬT, gồm cả mua hàng); biên lãi = lãi / doanh thu
  const revenue = active.reduce((sum, o) => sum + o.total, 0);
  const expenseTotal = expenses.reduce((sum, e) => sum + e.amount, 0);
  const profit = revenue - expenseTotal;
  const margin = revenue > 0 ? (profit / revenue) * 100 : null;
  const generalCosts = expenses.filter((e) => e.category !== "purchase").reduce((sum, e) => sum + e.amount, 0);

  // Lãi từng món = doanh thu món − vốn món (số lượng × giá vốn DỰ KIẾN). Chi phí chung chỉ trừ ở tổng.
  const perItem = items
    .map((item) => {
      const lines = active.flatMap((o) => o.lines.filter((l) => l.item_id === item.id));
      const qty = lines.reduce((sum, l) => sum + l.quantity, 0);
      const itemRevenue = lines.reduce((sum, l) => sum + l.quantity * l.unit_price, 0);
      const cost = qty * item.cost_price;
      return { item, qty, revenue: itemRevenue, cost, profit: itemRevenue - cost };
    })
    .filter((r) => r.qty > 0);
  const sumCost = perItem.reduce((sum, r) => sum + r.cost, 0);
  const sumItemProfit = perItem.reduce((sum, r) => sum + r.profit, 0);

  // Cảnh báo khi đóng chuyến
  const undelivered = active.filter((o) => o.status !== "delivered").length;
  const unpaid = active.filter((o) => o.total - o.amount_paid > 0).length;

  const base = `/quan-ly/chuyen/${trip.id}/lai-lo`;
  return (
    <main className="pb-24">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-5 px-4">
        <TripHeader trip={trip} />
        <h2 className="text-lg font-bold">Chi phí và lãi lỗ</h2>

        {closed && (
          <p className="rounded-2xl bg-contact-bg p-3 text-sm text-warn">
            Chuyến đã đóng nên số liệu chỉ để xem. Cần mở lại chuyến trước khi sửa.
          </p>
        )}

        {/* Tổng quan */}
        <section className="space-y-3 rounded-2xl bg-primary-soft p-4">
          <div className="flex justify-between">
            <span className="text-ink-muted">Doanh thu</span>
            <span className="font-semibold">{formatVnd(revenue)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Chi phí</span>
            <span className="font-semibold">{formatVnd(expenseTotal)}</span>
          </div>
          <div className="flex items-end justify-between border-t border-line pt-3">
            <span className="font-bold">{profit >= 0 ? "Lãi" : "Lỗ"}</span>
            <span className={`text-2xl font-bold ${profit >= 0 ? "text-primary" : "text-danger"}`}>
              {formatVnd(Math.abs(profit))}
            </span>
          </div>
          <p className="text-sm text-ink-muted">Biên lãi {margin === null ? "chưa có (chưa có doanh thu)" : formatPercent(margin)}</p>
        </section>

        {/* Danh sách chi phí */}
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-bold">Chi phí chuyến này</h2>
            <span className="font-bold">{formatVnd(expenseTotal)}</span>
          </div>
          {expenses.length === 0 ? (
            <p className="rounded-2xl bg-primary-soft p-4 text-ink-muted">Chưa có khoản chi phí nào.</p>
          ) : (
            <ul className="divide-y divide-line rounded-2xl border border-line">
              {expenses.map((e) => {
                const row = (
                  <div className="flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <p className="font-medium">{EXPENSE_CATEGORY_TEXT[e.category]}</p>
                      {e.note && <p className="truncate text-sm text-ink-muted">{e.note}</p>}
                    </div>
                    <p className="shrink-0 font-semibold">{formatVnd(e.amount)}</p>
                  </div>
                );
                return (
                  <li key={e.id}>
                    {closed ? row : (
                      <Link href={`${base}/chi-phi/${e.id}/sua`} className="block active:bg-primary-soft">
                        {row}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {!closed && (
            <Link
              href={`${base}/chi-phi/moi`}
              className="mt-3 flex min-h-[52px] items-center justify-center rounded-2xl border border-primary font-bold text-primary"
            >
              Thêm chi phí
            </Link>
          )}
        </section>

        {/* Lãi từng món */}
        <section>
          <h2 className="mb-2 text-lg font-bold">Lãi từng món</h2>
          {perItem.length === 0 ? (
            <p className="rounded-2xl bg-primary-soft p-4 text-ink-muted">Chưa có món nào được đặt.</p>
          ) : (
            <div className="rounded-2xl border border-line">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-ink-muted">
                    <th className="p-2 font-medium">Món</th>
                    <th className="p-2 text-right font-medium">Doanh thu</th>
                    <th className="p-2 text-right font-medium">Vốn</th>
                    <th className="p-2 text-right font-medium">Lãi</th>
                  </tr>
                </thead>
                <tbody>
                  {perItem.map((r) => (
                    <tr key={r.item.id} className="border-b border-line last:border-0">
                      <td className="p-2 font-medium">{r.item.short_name || r.item.name}</td>
                      <td className="p-2 text-right">{formatVnd(r.revenue)}</td>
                      <td className="p-2 text-right">{formatVnd(r.cost)}</td>
                      <td className={`p-2 text-right font-semibold ${r.profit < 0 ? "text-danger" : ""}`}>
                        {r.profit < 0 ? "−" : ""}
                        {formatVnd(Math.abs(r.profit))}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-line font-bold">
                    <td className="p-2">Tổng</td>
                    <td className="p-2 text-right">{formatVnd(revenue)}</td>
                    <td className="p-2 text-right">{formatVnd(sumCost)}</td>
                    <td className="p-2 text-right">
                      {sumItemProfit < 0 ? "−" : ""}
                      {formatVnd(Math.abs(sumItemProfit))}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
          <p className="mt-2 text-sm text-ink-muted">
            Lãi từng món = doanh thu − vốn dự kiến (số lượng × giá vốn nhập ở mục Menu). Chi phí chung (vận chuyển, đá lạnh,
            thùng xốp...) {formatVnd(generalCosts)} chỉ trừ ở tổng, không chia cho từng món. Lãi ở tổng quan tính theo chi phí
            thật (đã gồm mua hàng thật), nên có thể lệch với tổng lãi từng món nếu mua hàng thật khác dự kiến.
          </p>
        </section>

        {trip.status !== "draft" && (
          <TripStatusBox tripId={trip.id} status={closed ? "closed" : "open"} undelivered={undelivered} unpaid={unpaid} />
        )}

        <DeleteTripSection
          tripId={trip.id}
          tripName={trip.name}
          status={trip.status}
          orders={counts.orders}
          items={counts.items}
          expenses={counts.expenses}
        />
      </div>
      <TripNav tripId={trip.id} active="profit" />
    </main>
  );
}
