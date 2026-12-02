import { NotFoundContent } from "@/components/not-found-content";

// Trang "không tìm thấy" chung của cả site (đường dẫn không tồn tại). Đọc cấu hình shop nên luôn chạy lúc có yêu cầu.
export const dynamic = "force-dynamic";

export default function NotFound() {
  return <NotFoundContent />;
}
