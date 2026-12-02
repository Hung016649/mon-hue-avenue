"use client";
import { useState, useTransition } from "react";
import { cancelOrderAsAdmin } from "./actions";

// Nút "Hủy đơn" của admin: bấm lần 1 hiện hộp xác nhận (hủy đơn không khôi phục bằng nút, chỉ đổi lại trạng thái tay)
export function CancelAdminButton({ tripId, orderId }: { tripId: string; orderId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="min-h-[52px] w-full rounded-2xl border border-danger font-bold text-danger"
      >
        Hủy đơn
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-danger p-3">
      <p className="font-medium">Hủy đơn này? Đơn hủy không tính vào cần mua, danh sách giao và doanh thu.</p>
      {error && (
        <p role="alert" className="rounded-xl bg-contact-bg p-3 text-sm font-medium text-warn">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={isPending}
          className="min-h-[48px] flex-1 rounded-xl border border-line font-semibold"
        >
          Không
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              const result = await cancelOrderAsAdmin(tripId, orderId);
              if (result?.error) setError(result.error);
            })
          }
          className="min-h-[48px] flex-1 rounded-xl bg-danger font-bold text-white disabled:opacity-60"
        >
          {isPending ? "Đang hủy..." : "Có, hủy đơn"}
        </button>
      </div>
    </div>
  );
}
