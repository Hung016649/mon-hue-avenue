import Link from "next/link";
import { TripStatusBadge } from "@/components/status-badge";
import type { TripSummary } from "@/lib/admin-trips";
import { formatDay, formatDeadline, formatTimeLeftShort, formatVnd } from "@/lib/format";
import type { Trip } from "@/lib/types";

/** "Lãi 520.000đ" hoặc "Lỗ 50.000đ" (luôn có chữ, không chỉ dựa vào màu) */
export function profitText(profit: number): string {
  return profit >= 0 ? `Lãi ${formatVnd(profit)}` : `Lỗ ${formatVnd(-profit)}`;
}

// Thẻ một chuyến trong danh sách chuyến (màn admin 2)
export function TripCard({ trip, summary }: { trip: Trip; summary: TripSummary }) {
  const closed = trip.status === "closed";
  return (
    <div className="rounded-2xl border border-line p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="font-bold">{trip.name}</p>
        <TripStatusBadge trip={trip} />
      </div>

      {closed ? (
        <>
          <p className="mt-1 text-sm text-ink-muted">
            {summary.orderCount} đơn · Doanh thu {formatVnd(summary.revenue)}
          </p>
          <p className={`mt-1 font-semibold ${summary.profit >= 0 ? "text-primary" : "text-danger"}`}>
            {profitText(summary.profit)}
          </p>
        </>
      ) : (
        <>
          <p className="mt-1 text-sm text-ink-muted">
            {trip.depart_date ? `Đi Huế ${formatDay(trip.depart_date)} · ` : ""}Chốt {formatDeadline(trip.closes_at)}
            {trip.delivery_date ? ` · Giao ${formatDay(trip.delivery_date)}` : ""}
          </p>
          <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
            <div>
              <dt className="text-ink-muted">Đơn</dt>
              <dd className="font-semibold">{summary.orderCount}</dd>
            </div>
            <div>
              <dt className="text-ink-muted">Doanh thu</dt>
              <dd className="font-semibold">{formatVnd(summary.revenue)}</dd>
            </div>
            <div>
              <dt className="text-ink-muted">Hạn chốt</dt>
              <dd className="font-semibold text-warn">{formatTimeLeftShort(trip.closes_at)}</dd>
            </div>
          </dl>
        </>
      )}

      <div className="mt-3 flex gap-3">
        <Link
          href={`/quan-ly/chuyen/${trip.id}/don`}
          className={`flex min-h-[48px] flex-1 items-center justify-center rounded-xl font-bold ${
            closed ? "border border-primary text-primary" : "bg-primary text-white"
          }`}
        >
          {closed ? "Xem" : "Mở chuyến"}
        </Link>
        {/* Chuyến sau thường giống chuyến trước: sao chép rồi chỉ sửa ngày */}
        {closed && (
          <Link
            href={`/quan-ly/chuyen/moi?sao-chep=${trip.id}`}
            className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-primary px-2 text-center font-bold text-white"
          >
            Sao chép chuyến
          </Link>
        )}
      </div>
    </div>
  );
}
