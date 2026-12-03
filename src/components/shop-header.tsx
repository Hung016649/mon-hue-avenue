"use client";
// Đầu trang: thanh màu xanh thương hiệu DÍNH ở trên cùng (cuộn trang vẫn đứng yên), logo là chiếc lá (lá chuối gói bánh).
// Bấm vào logo hoặc tên shop thì về trang chủ; có nút quay lại bên trái. Cùng một thanh cho trang khách và khu quản lý;
// khu quản lý dùng tông xanh đậm hơn để chủ shop nhìn là biết đang ở trang quản lý.
// Là Client Component vì cần biết đang ở trang nào (usePathname) và điều khiển nút Back (useRouter).

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export function ShopHeader({ shopName, subtitle }: { shopName: string; subtitle?: string }) {
  const pathname = usePathname();
  const router = useRouter();

  // Khu quản lý có "trang chủ" riêng là danh sách chuyến; còn lại là trang chủ của khách
  const isAdmin = pathname.startsWith("/quan-ly");
  const home = isAdmin ? "/quan-ly" : "/";
  const atHome = pathname === home;

  // Quay lại một bước như nút Back của trình duyệt. Nếu không có bước nào để lùi
  // (ví dụ mở thẳng link từ Zalo) thì URL không đổi sau một lúc, lúc đó về trang chủ.
  function goBack() {
    const before = window.location.href;
    window.history.back();
    window.setTimeout(() => {
      if (window.location.href === before) router.push(home);
    }, 300);
  }

  return (
    <header
      className={`sticky top-0 z-30 mb-4 flex items-center gap-2 px-3 py-2.5 text-white shadow-[0_2px_10px_rgba(20,35,27,0.18)] bg-linear-to-r ${
        isAdmin ? "from-primary-dark to-primary" : "from-primary to-primary-light"
      }`}
    >
      {!atHome && (
        <button
          type="button"
          onClick={goBack}
          aria-label="Quay lại"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white active:bg-white/30"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      )}

      <Link
        href={home}
        aria-label={`${shopName}, về trang chủ`}
        className="flex min-h-[44px] min-w-0 flex-1 items-center gap-3 rounded-xl active:bg-white/10"
      >
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm"
        >
          <LeafIcon />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-[17px] font-bold leading-tight">{shopName}</span>
          {subtitle && <span className="truncate text-[13px] leading-tight text-white/90">{subtitle}</span>}
        </span>
      </Link>
    </header>
  );
}

// Chiếc lá: viền theo màu chữ (xanh chính), nền lá xanh nhạt
function LeafIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 40 C8 18 20 8 41 7 C42 28 32 40 8 40 Z" fill="#EEF6F0" />
      <path d="M8 40 C16 30 24 22 34 14" />
      <path d="M18 31 L18 24 M24 26 L30 27 M14 36 L8 33" />
    </svg>
  );
}
