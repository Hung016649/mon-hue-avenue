import { isTripOrderable } from "@/lib/trips";
import type { Trip } from "@/lib/types";

// Nhãn trạng thái luôn có chữ, không chỉ dựa vào màu (quy tắc giao diện)
export function Badge({ children, tone = "gray" }: { children: React.ReactNode; tone?: "gray" | "green" | "orange" | "peach" | "outline" }) {
  const tones = {
    gray: "bg-gray-100 text-ink-muted",
    green: "bg-primary-soft text-primary",
    orange: "border border-warn bg-contact-bg text-warn",
    peach: "bg-contact-bg text-warn", // chưa trả: nền cam nhạt
    outline: "border border-warn bg-white text-warn", // đã cọc: viền cam
  };
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

/** Nhãn của chuyến: Nháp / Đang mở / Đã chốt đơn (open nhưng quá hạn, suy ra từ hạn chốt) / Đã đóng */
export function TripStatusBadge({ trip }: { trip: Pick<Trip, "status" | "closes_at"> }) {
  if (trip.status === "draft") return <Badge>Nháp</Badge>;
  if (trip.status === "closed") return <Badge>Đã đóng</Badge>;
  return isTripOrderable(trip) ? <Badge tone="green">Đang mở</Badge> : <Badge tone="orange">Đã chốt đơn</Badge>;
}
