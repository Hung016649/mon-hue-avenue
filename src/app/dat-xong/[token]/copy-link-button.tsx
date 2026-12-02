"use client";
import { useState } from "react";

// Nút sao chép link đơn vào clipboard (cần chạy ở trình duyệt nên là Client Component)
export function CopyLinkButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.origin + path);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Trình duyệt không cho phép sao chép: hiện hộp thoại để khách tự chép
      window.prompt("Sao chép link đơn:", window.location.origin + path);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="min-h-[52px] w-full rounded-2xl border border-primary font-bold text-primary"
    >
      {copied ? "Đã sao chép link" : "Sao chép link đơn"}
    </button>
  );
}
