// Đầu trang khách: tên shop + dòng giới thiệu
export function ShopHeader({ shopName, subtitle }: { shopName: string; subtitle?: string }) {
  return (
    <header className="px-4 pb-3 pt-5">
      <p className="text-lg font-bold text-primary">{shopName}</p>
      {subtitle && <p className="text-sm text-ink-muted">{subtitle}</p>}
    </header>
  );
}
