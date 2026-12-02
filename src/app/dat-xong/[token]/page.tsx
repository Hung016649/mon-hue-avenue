import Link from "next/link";
import { NotFoundContent } from "@/components/not-found-content";
import { ShopHeader } from "@/components/shop-header";
import { formatDay, formatDeadline, formatVnd } from "@/lib/format";
import { getShopSettings } from "@/lib/shop";
import { createAdminClient } from "@/lib/supabase/admin";
import { CopyLinkButton } from "./copy-link-button";

export const dynamic = "force-dynamic";

// Kết quả select kèm bảng liên quan (giống JOIN): đơn + món trong đơn + chuyến
type OrderWithLines = {
  code: string;
  token: string;
  room: string;
  trips: { closes_at: string; delivery_date: string | null };
  order_items: { quantity: number; unit_price: number; items: { name: string; unit: string } }[];
};

// Màn 3: xác nhận đơn. Đường dẫn dùng chính token của đơn nên không đoán được mã của người khác.
export default async function OrderDonePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("orders")
    .select("code, token, room, trips(closes_at, delivery_date), order_items(quantity, unit_price, items(name, unit))")
    .eq("token", token)
    .maybeSingle();
  if (!data) return <NotFoundContent />;

  const order = data as unknown as OrderWithLines;
  const shop = await getShopSettings();
  const total = order.order_items.reduce((sum, l) => sum + l.quantity * l.unit_price, 0);

  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} />
      <div className="space-y-4 px-4">
        <div>
          <h1 className="text-xl font-bold text-primary">Đặt hàng thành công</h1>
          <p className="mt-1 text-ink-muted">
            Cảm ơn bạn đã ủng hộ {shop.shop_name}. Bạn thanh toán sau khi nhận hàng; mã QR sẽ hiện ở trang đơn khi hàng
            sẵn sàng giao.
          </p>
        </div>

        <div className="rounded-2xl bg-primary-soft p-4 text-center">
          <p className="text-sm text-ink-muted">Mã đơn</p>
          <p className="text-3xl font-bold tracking-wide text-primary">{order.code}</p>
          <p className="mt-1 text-sm text-ink-muted">
            Lưu mã này cùng số điện thoại để tra cứu lại đơn nếu mất link.
          </p>
        </div>

        <section className="rounded-2xl border border-line p-3">
          <h2 className="font-bold">Đơn của bạn</h2>
          <ul className="mt-2 divide-y divide-line">
            {order.order_items.map((l, idx) => (
              <li key={idx} className="flex justify-between gap-3 py-2">
                <span>
                  {l.items.name} × {l.quantity} {l.items.unit}
                </span>
                <span className="font-medium">{formatVnd(l.quantity * l.unit_price)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-1 flex justify-between border-t border-line pt-2 text-lg font-bold">
            <span>Tổng cộng</span>
            <span className="text-primary">{formatVnd(total)}</span>
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Giao ngày {formatDay(order.trips.delivery_date) || "(sẽ báo sau)"} · Số phòng {order.room}
          </p>
        </section>

        <Link
          href={`/don/${order.token}`}
          className="flex min-h-[52px] items-center justify-center rounded-2xl bg-primary font-bold text-white"
        >
          Xem đơn của tôi
        </Link>
        <CopyLinkButton path={`/don/${order.token}`} />

        <p className="text-sm text-ink-muted">
          Mọi thay đổi đơn có thể làm tại link trên đến hết hạn chốt {formatDeadline(order.trips.closes_at)}.
        </p>
      </div>
    </main>
  );
}
