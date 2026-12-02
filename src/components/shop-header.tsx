"use client";
// Đầu trang: DÍNH ở trên cùng (cuộn trang vẫn đứng yên). Bấm vào tên shop ở bất kỳ chỗ nào trên thanh thì về trang chủ;
// có nút quay lại bên trái. Cùng một thanh cho trang khách và khu quản lý, chỉ khác "trang chủ" là gì.
// Là Client Component vì cần biết đang ở trang nào (usePathname) và điều khiển nút Back (useRouter).

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export function ShopHeader({ shopName, subtitle }: { shopName: string; subtitle?: string }) {
  const pathname = usePathname();
  const router = useRouter();

  // Khu quản lý có "trang chủ" riêng là danh sách chuyến; còn lại là trang chủ của khách
  const home = pathname.startsWith("/quan-ly") ? "/quan-ly" : "/";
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
    <header className="sticky top-0 z-30 flex items-center gap-1 border-b border-line bg-white px-2 py-2">
      {atHome ? (
        <span className="w-2 shrink-0" aria-hidden="true" />
      ) : (
        <button
          type="button"
          onClick={goBack}
          aria-label="Quay lại"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-primary active:bg-primary-soft"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      )}
      <Link
        href={home}
        aria-label={`${shopName}, về trang chủ`}
        className="flex min-h-[44px] min-w-0 flex-1 flex-col justify-center rounded-xl px-2 active:bg-primary-soft"
      >
        <span className="truncate text-lg font-bold leading-tight text-primary">{shopName}</span>
        {subtitle && <span className="truncate text-sm leading-tight text-ink-muted">{subtitle}</span>}
      </Link>
    </header>
  );
}
