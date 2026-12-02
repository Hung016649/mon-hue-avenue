import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Font Inter, chỉ tải bộ ký tự tiếng Việt (+ latin) cho nhẹ
const inter = Inter({
  subsets: ["vietnamese", "latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Món Huế Avenue",
  description: "Đặt đồ Huế xách tay về Sài Gòn theo chuyến",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={inter.variable}>
      <body className="font-sans antialiased">
        {/* Mobile-first: trên máy tính căn giữa, rộng tối đa 480px */}
        <div className="mx-auto min-h-screen w-full max-w-[480px]">
          {children}
        </div>
      </body>
    </html>
  );
}
