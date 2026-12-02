"use client";
import { useState, useTransition } from "react";
import { formatVnd } from "@/lib/format";
import { setDelivered } from "./actions";

// Ô tick "Đã giao". Tick mà đơn còn thiếu tiền thì hỏi luôn "Đã thu đủ tiền chưa?".
export function DeliveredCheck({
  tripId,
  orderId,
  customerName,
  delivered,
  remaining,
  disabled,
}: {
  tripId: string;
  orderId: string;
  customerName: string;
  delivered: boolean;
  remaining: number; // số tiền còn thiếu
  disabled?: boolean;
}) {
  const [checked, setChecked] = useState(delivered);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function save(next: boolean, collectAll: boolean) {
    setError(null);
    setAsking(false);
    setChecked(next); // đổi ngay trên màn hình cho nhanh, lỗi thì trả lại
    startTransition(async () => {
      const result = await setDelivered(tripId, orderId, next, collectAll);
      if (result.error) {
        setChecked(!next);
        setError(result.error);
      }
    });
  }

  function onClick() {
    if (checked) save(false, false); // bỏ tick
    else if (remaining > 0) setAsking(true); // tick: còn thiếu tiền thì hỏi
    else save(true, false);
  }

  return (
    <div className="flex shrink-0 flex-col items-center">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={`Đã giao cho ${customerName}`}
        onClick={onClick}
        disabled={disabled || isPending}
        className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 text-xl font-bold disabled:opacity-60 ${
          checked ? "border-primary bg-primary text-white" : "border-line bg-white text-transparent"
        }`}
      >
        ✓
      </button>
      <span className={`mt-1 text-xs font-semibold ${checked ? "text-primary" : "text-ink-muted"}`}>
        {checked ? "Đã giao" : "Chưa giao"}
      </span>

      {asking && (
        <div role="dialog" aria-label="Đã thu đủ tiền chưa?" className="fixed inset-0 z-20 flex items-end justify-center bg-black/40 sm:items-center">
          <div className="w-full max-w-[480px] space-y-3 rounded-t-2xl bg-white p-4 sm:rounded-2xl">
            <p className="text-lg font-bold">Đã thu đủ tiền chưa?</p>
            <p className="text-ink-muted">
              {customerName} còn thiếu <span className="font-semibold text-ink">{formatVnd(remaining)}</span>.
            </p>
            <button
              type="button"
              onClick={() => save(true, true)}
              className="min-h-[52px] w-full rounded-2xl bg-primary font-bold text-white"
            >
              Đã thu đủ
            </button>
            <button
              type="button"
              onClick={() => save(true, false)}
              className="min-h-[52px] w-full rounded-2xl border border-primary font-bold text-primary"
            >
              Chưa thu, chỉ đánh dấu đã giao
            </button>
            <button type="button" onClick={() => setAsking(false)} className="min-h-[48px] w-full font-semibold text-ink-muted">
              Hủy
            </button>
          </div>
        </div>
      )}

      {error && (
        <span role="alert" className="mt-1 max-w-[100px] text-center text-xs font-medium text-warn">
          {error}
        </span>
      )}
    </div>
  );
}
