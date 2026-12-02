"use client";
import { useState, useTransition } from "react";
import { ORDER_STATUSES, ORDER_STATUS_TEXT, type OrderStatus } from "@/lib/order-labels";
import { bulkSetStatus } from "./actions";

// Đổi trạng thái cả chuyến một lượt (ví dụ "tất cả → Đang về SG"). Có hộp xác nhận vì đổi nhiều đơn cùng lúc.
export function BulkStatus({ tripId, activeCount }: { tripId: string; activeCount: number }) {
  const targets = ORDER_STATUSES.filter((s) => s !== "cancelled"); // không hủy hàng loạt
  const [target, setTarget] = useState<OrderStatus>("in_transit");
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function run() {
    startTransition(async () => {
      const result = await bulkSetStatus(tripId, target);
      setConfirming(false);
      if (result.error) setMessage({ ok: false, text: result.error });
      else setMessage({ ok: true, text: `Đã đổi ${result.count ?? 0} đơn sang “${ORDER_STATUS_TEXT[target]}”.` });
    });
  }

  return (
    <details className="rounded-2xl border border-line p-3">
      <summary className="flex min-h-[44px] cursor-pointer items-center font-semibold">Đổi trạng thái hàng loạt</summary>
      <div className="mt-2 space-y-3">
        <p className="text-sm text-ink-muted">Chuyển tất cả đơn của chuyến (trừ đơn đã hủy) sang một trạng thái.</p>
        <select
          value={target}
          onChange={(e) => {
            setTarget(e.target.value as OrderStatus);
            setConfirming(false);
            setMessage(null);
          }}
          className="input"
          aria-label="Trạng thái mới"
        >
          {targets.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_TEXT[s]}
            </option>
          ))}
        </select>

        {!confirming ? (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            disabled={activeCount === 0}
            className="min-h-[48px] w-full rounded-xl border border-primary font-bold text-primary disabled:opacity-50"
          >
            Đổi trạng thái
          </button>
        ) : (
          <div className="space-y-3 rounded-xl bg-contact-bg p-3">
            <p className="font-medium">
              Đổi trạng thái của các đơn (không tính đơn đã hủy) sang “{ORDER_STATUS_TEXT[target]}”?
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
                {isPending ? "Đang đổi..." : "Có, đổi"}
              </button>
            </div>
          </div>
        )}

        {message && (
          <p
            role={message.ok ? "status" : "alert"}
            className={`rounded-xl p-3 text-sm font-semibold ${message.ok ? "bg-primary-soft text-primary" : "bg-contact-bg text-warn"}`}
          >
            {message.text}
          </p>
        )}
      </div>
    </details>
  );
}
