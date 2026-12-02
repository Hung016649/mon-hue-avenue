"use client";
import { useActionState, useState } from "react";
import { cancelOrder, type CancelOrderState } from "./actions";

// Nút "Hủy đơn": bấm lần 1 hiện hộp xác nhận, bấm "Có, hủy đơn" mới gửi lên server
export function CancelButton({ token }: { token: string }) {
  const [confirming, setConfirming] = useState(false);
  // bind: gắn sẵn token làm tham số đầu của Server Action
  const [state, formAction, isPending] = useActionState<CancelOrderState, FormData>(cancelOrder.bind(null, token), {});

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
    <form action={formAction} className="space-y-3 rounded-2xl border border-danger p-3">
      <p className="font-medium">Bạn chắc chắn muốn hủy đơn này? Sau khi hủy sẽ không khôi phục được.</p>
      {state.error && (
        <p role="alert" className="rounded-xl bg-contact-bg p-3 text-sm font-medium text-warn">
          {state.error}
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
          type="submit"
          disabled={isPending}
          className="min-h-[48px] flex-1 rounded-xl bg-danger font-bold text-white disabled:opacity-60"
        >
          {isPending ? "Đang hủy..." : "Có, hủy đơn"}
        </button>
      </div>
    </form>
  );
}
