import Link from "next/link";

// Không tìm thấy trong khu quản lý (chuyến, đơn, món... đã bị xóa hoặc đường dẫn sai)
export default function ManageNotFound() {
  return (
    <main className="px-4 pb-8 pt-10">
      <h1 className="text-xl font-bold">Không tìm thấy</h1>
      <p className="mt-2 text-ink-muted">Chuyến, đơn hoặc mục bạn mở không tồn tại hoặc đường dẫn bị sai.</p>
      <Link
        href="/quan-ly"
        className="mt-6 flex min-h-[52px] items-center justify-center rounded-2xl bg-primary font-bold text-white"
      >
        Về danh sách chuyến
      </Link>
    </main>
  );
}
