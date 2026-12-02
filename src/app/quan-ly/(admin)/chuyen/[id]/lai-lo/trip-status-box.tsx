"use client";
import { useState, useTransition } from "react";
import { closeTrip, reopenTrip } from "./actions";

// Khung "Đóng chuyến" / "Mở lại chuyến" ở cuối màn Lãi lỗ. Đổi trạng thái chuyến nên luôn hỏi xác nhận.
export function TripStatusBox({
  tripId,
  status,
  undelivered,
  unpaid,
}: {
  tripId: string;
  status: "open" | "closed";
  undelivered: number; // số đơn chưa giao (không tính đơn hủy)
  unpaid: number; // số đơn còn thiếu tiền
}) {
  const closed = status === "closed";
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function run() {
    setError(null);
    startTransition(async () => {
      const result = closed ? await reopenTrip(tripId) : await closeTrip(tripId);
      if (result.error) setError(result.error);
      setConfirming(false);
    });
  }

  return (
    <section className="space-y-3 rounded-2xl border border-line p-4">
      <h2 className="text-lg font-bold">{closed ? "Chuyến đã đóng" : "Đóng chuyến"}</h2>
      <p className="text-sm text-ink-muted">
        {closed
          ? "Chuyến đang bị khóa: đơn, menu, chi phí chỉ để xem. Mở lại chuyến khi cần sửa số liệu."
          : "Đóng chuyến không xóa dữ liệu. Khách chỉ xem được đơn, không sửa được nữa. Có thể mở lại khi cần."}
      </p>

      {!closed && (undelivered > 0 || unpaid > 0) && (
        <p className="rounded-xl bg-contact-bg p-3 text-sm font-medium text-warn">
          Lưu ý: còn {undelivered} đơn chưa giao và {unpaid} đơn còn thiếu tiền.
        </p>
      )}

      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className={`min-h-[52px] w-full rounded-2xl font-bold ${
            closed ? "bg-primary text-white" : "border border-danger text-danger"
          }`}
        >
          {closed ? "Mở lại chuyến" : "Đóng chuyến"}
        </button>
      ) : (
        <div className="space-y-3 rounded-xl bg-contact-bg p-3">
          <p className="font-medium">
            {closed ? "Mở lại chuyến này để sửa số liệu?" : "Đóng chuyến này? Mọi chỉnh sửa sẽ bị khóa cho đến khi mở lại."}
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={isPending}
              className="min-h-[48px] flex-1 rounded-xl border border-line bg-white font-semibold"
            >
              Không
            </button>
            <button
              type="button"
              onClick={run}
              disabled={isPending}
              className="min-h-[48px] flex-1 rounded-xl bg-primary font-bold text-white disabled:opacity-60"
            >
              {isPending ? "Đang lưu..." : closed ? "Có, mở lại" : "Có, đóng chuyến"}
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-xl bg-contact-bg p-3 text-sm font-medium text-warn">
          {error}
        </p>
      )}
    </section>
  );
}
