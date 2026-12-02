"use client";
// Trang lỗi chung (Next gọi khi một trang bị lỗi bất ngờ, ví dụ database tạm thời không trả lời).
// Phải là Client Component vì có nút "Thử lại" (reset).

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="px-4 pb-8 pt-10">
      <h1 className="text-xl font-bold">Có lỗi xảy ra</h1>
      <p className="mt-2 text-ink-muted">Hệ thống đang gặp trục trặc, bạn thử lại sau ít phút nhé. Dữ liệu của bạn không bị mất.</p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 min-h-[52px] w-full rounded-2xl bg-primary font-bold text-white"
      >
        Thử lại
      </button>
      {/* Dùng thẻ a thường (tải lại cả trang) để thoát hẳn khỏi trạng thái lỗi */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="mt-3 flex min-h-[52px] items-center justify-center rounded-2xl border border-primary font-bold text-primary">
        Về trang chính
      </a>
    </main>
  );
}
