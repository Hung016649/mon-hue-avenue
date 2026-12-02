"use client";
// Lỗi nặng ở chính khung trang (layout gốc bị lỗi): phải tự có <html> và <body>, và không dùng được CSS của app.

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="vi">
      <body style={{ fontFamily: "system-ui, sans-serif", maxWidth: 480, margin: "0 auto", padding: "40px 16px" }}>
        <h1 style={{ fontSize: 20 }}>Có lỗi xảy ra</h1>
        <p style={{ color: "#52625A" }}>Hệ thống đang gặp trục trặc, bạn thử lại sau ít phút nhé.</p>
        <button
          type="button"
          onClick={reset}
          style={{ minHeight: 52, width: "100%", border: 0, borderRadius: 16, background: "#1F7A4D", color: "#fff", fontWeight: 700, fontSize: 16 }}
        >
          Thử lại
        </button>
      </body>
    </html>
  );
}
