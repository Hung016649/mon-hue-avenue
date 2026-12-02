import Link from "next/link";

// Thanh chuyển mục cố định ở đáy các trang của một chuyến (thiết kế admin: Đơn, Menu, Cần mua, Giao, Lãi lỗ).
// Mỗi màn làm xong thì thêm tab tương ứng vào đây; chưa làm thì chưa hiện để khỏi có nút chết.
const TABS = [
  { key: "orders", label: "Đơn", path: "/don" },
  { key: "menu", label: "Menu", path: "/menu" },
  { key: "buy", label: "Cần mua", path: "/can-mua" },
  { key: "deliver", label: "Giao", path: "/giao" },
  { key: "profit", label: "Lãi lỗ", path: "/lai-lo" },
] as const;

export type TripNavKey = (typeof TABS)[number]["key"];

export function TripNav({ tripId, active }: { tripId: string; active: TripNavKey }) {
  return (
    <nav
      aria-label="Chuyển mục"
      className="fixed bottom-0 left-1/2 z-10 grid w-full max-w-[480px] -translate-x-1/2 border-t border-line bg-white"
      style={{ gridTemplateColumns: `repeat(${TABS.length}, minmax(0, 1fr))` }}
    >
      {TABS.map((t) => (
        <Link
          key={t.key}
          href={`/quan-ly/chuyen/${tripId}${t.path}`}
          aria-current={t.key === active ? "page" : undefined}
          className={`flex min-h-[56px] items-center justify-center text-sm font-semibold ${
            t.key === active ? "bg-primary-soft text-primary" : "text-ink-muted"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
