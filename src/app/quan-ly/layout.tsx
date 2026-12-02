import type { Metadata } from "next";

// Khu quản lý: không cho công cụ tìm kiếm lập chỉ mục
export const metadata: Metadata = {
  title: "Quản lý · Món Huế Avenue",
  robots: { index: false, follow: false },
};

export default function ManageLayout({ children }: { children: React.ReactNode }) {
  return children;
}
