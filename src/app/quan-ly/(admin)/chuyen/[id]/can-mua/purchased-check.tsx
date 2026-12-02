"use client";
import { useState, useTransition } from "react";
import { setItemPurchased } from "./actions";

// Ô tick "đã mua" của một món. Luôn có chữ "Đã mua" / "Chưa mua", không chỉ dựa vào màu.
export function PurchasedCheck({ tripId, itemId, itemName, purchased, disabled }: { tripId: string; itemId: string; itemName: string; purchased: boolean; disabled?: boolean }) {
  const [checked, setChecked] = useState(purchased);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function toggle() {
    const next = !checked;
    setChecked(next); // đổi ngay trên màn hình cho nhanh, lỗi thì trả lại
    setError(null);
    startTransition(async () => {
      const result = await setItemPurchased(tripId, itemId, next);
      if (result.error) {
        setChecked(!next);
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex shrink-0 flex-col items-center">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={`Đã mua ${itemName}`}
        onClick={toggle}
        disabled={disabled || isPending}
        className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 text-xl font-bold disabled:opacity-60 ${
          checked ? "border-primary bg-primary text-white" : "border-line bg-white text-transparent"
        }`}
      >
        ✓
      </button>
      <span className={`mt-1 text-xs font-semibold ${checked ? "text-primary" : "text-ink-muted"}`}>
        {checked ? "Đã mua" : "Chưa mua"}
      </span>
      {error && (
        <span role="alert" className="mt-1 max-w-[100px] text-center text-xs font-medium text-warn">
          {error}
        </span>
      )}
    </div>
  );
}
