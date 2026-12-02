import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Mọi trang trong nhóm (admin) đều qua cửa này: không phải admin thì bị đưa về trang đăng nhập.
// (admin) là "route group": tên thư mục trong ngoặc chỉ để gom nhóm, KHÔNG xuất hiện trên đường dẫn.
// Lưu ý: layout không thay được kiểm tra trong từng Server Action, mỗi thao tác sửa dữ liệu phải tự gọi requireAdmin().
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return children;
}
