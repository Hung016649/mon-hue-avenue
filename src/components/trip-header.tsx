import Link from "next/link";
import { TripStatusBadge } from "@/components/status-badge";
import { formatDay, formatDeadline } from "@/lib/format";
import type { Trip } from "@/lib/types";

// Đầu trang của một chuyến: nút quay lại, tên chuyến, nhãn trạng thái, hạn chốt và ngày giao
export function TripHeader({ trip }: { trip: Trip }) {
  return (
    <>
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
    </>
  );
}
