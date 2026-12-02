"use client";
import { useState, useTransition } from "react";
import { toggleItemActive } from "./actions";

// Công tắc bật/tắt bán. Luôn có chữ "Đang bán" / "Đã ẩn", không chỉ dựa vào màu.
export function ActiveToggle({ tripId, itemId, active, disabled }: { tripId: string; itemId: string; active: boolean; disabled?: boolean }) {
  const [checked, setChecked] = useState(active);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function onToggle() {
    const next = !checked;
    setChecked(next); // đổi ngay trên màn hình cho nhanh, lỗi thì trả lại
    setError(null);
    startTransition(async () => {
      const result = await toggleItemActive(tripId, itemId, next);
      if (result.error) {
        setChecked(!next);
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex shrink-0 flex-col items-end">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={checked ? "Đang bán, bấm để ẩn món" : "Đã ẩn, bấm để bán lại"}
        onClick={onToggle}
        disabled={disabled || isPending}
        className="flex min-h-[44px] min-w-[44px] items-center gap-2 disabled:opacity-60"
      >
        <span className={`relative h-7 w-12 rounded-full transition-colors ${checked ? "bg-primary" : "bg-gray-300"}`}>
          <span
            className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`}
          />
        </span>
      </button>
      <span className={`text-xs font-semibold ${checked ? "text-primary" : "text-ink-muted"}`}>
        {checked ? "Đang bán" : "Đã ẩn"}
      </span>
      {error && (
        <span role="alert" className="mt-1 max-w-[140px] text-right text-xs font-medium text-warn">
          {error}
        </span>
      )}
    </div>
  );
}
