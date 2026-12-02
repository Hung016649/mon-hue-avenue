"use client";
import { useState } from "react";

// Nút nhỏ "Sao chép": chép một đoạn chữ vào clipboard (cần trình duyệt nên là Client Component).
// Truyền `text` để chép nguyên văn, hoặc `path` (ví dụ "/chuyen/abc") để chép thành link đầy đủ của trang web.
export function CopyButton({ text, path, label = "Sao chép" }: { text?: string; path?: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const value = path ? window.location.origin + path : (text ?? "");
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Sao chép nội dung:", value); // trình duyệt không cho chép tự động
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="min-h-[44px] shrink-0 rounded-xl border border-primary px-3 text-sm font-semibold text-primary"
    >
      {copied ? "Đã chép" : label}
    </button>
  );
}
