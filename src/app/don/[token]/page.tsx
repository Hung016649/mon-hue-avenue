import Link from "next/link";
import { NotFoundContent } from "@/components/not-found-content";
import { CopyButton } from "@/components/copy-button";
import { ShopHeader } from "@/components/shop-header";
import { formatDay, formatDeadline, formatVnd } from "@/lib/format";
import { canCustomerModify, getOrderByToken, orderTotal, paymentStatus, type OrderStatus } from "@/lib/orders";
import { getShopSettings } from "@/lib/shop";
import type { ShopSettings } from "@/lib/types";
import { CancelButton } from "./cancel-button";

export const dynamic = "force-dynamic";

// 5 bước hiển thị trên thanh trạng thái (đơn hủy không nằm trong 5 bước này)
const STEPS: { status: OrderStatus; short: string }[] = [
  { status: "received", short: "Đã nhận" },
  { status: "purchased", short: "Đã mua" },
  { status: "in_transit", short: "Về SG" },
  { status: "ready", short: "Sẵn sàng" },
  { status: "delivered", short: "Đã giao" },
];

const STATUS_TEXT: Record<OrderStatus, string> = {
  received: "Đã nhận",
  purchased: "Đã mua",
  in_transit: "Đang về Sài Gòn",
  ready: "Sẵn sàng giao",
  delivered: "Đã giao",
  cancelled: "Đã hủy",
};

// Trang đơn của khách: /don/<token>. Token ngẫu nhiên là lớp bảo vệ chính nên hiện đầy đủ SĐT và số phòng.
export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const order = await getOrderByToken(token);
  if (!order) return <NotFoundContent />;

  const shop = await getShopSettings();
  const total = orderTotal(order);
  const pay = paymentStatus(order.amount_paid, total);
  const remaining = Math.max(0, total - order.amount_paid);
  const cancelled = order.status === "cancelled";
  const modifiable = canCustomerModify(order);

  // Khối QR hiện khi: sẵn sàng giao hoặc đã giao, chưa hủy, còn thiếu tiền, shop đã cấu hình thanh toán
  const showPayment =
    (order.status === "ready" || order.status === "delivered") &&
    !cancelled &&
    remaining > 0 &&
    Boolean(shop.bank_name && shop.bank_account_number);

  const currentStep = STEPS.findIndex((s) => s.status === order.status);

  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} />
      <div className="space-y-4 px-4">
        <div>
          <h1 className="text-xl font-bold">Đơn {order.code}</h1>
          <p className="text-sm text-ink-muted">
            {order.trip.name}
            {order.trip.delivery_date ? ` · Giao ${formatDay(order.trip.delivery_date)}` : ""}
          </p>
        </div>

        {/* Trạng thái đơn */}
        <section className="rounded-2xl border border-line p-3">
          <p className="text-sm text-ink-muted">Trạng thái đơn</p>
          <p className={`text-lg font-bold ${cancelled ? "text-danger" : "text-primary"}`}>
            {STATUS_TEXT[order.status]}
          </p>
          {!cancelled && (
            <ol className="mt-3 flex justify-between gap-1 text-center text-xs">
              {STEPS.map((s, idx) => (
                <li key={s.status} className="flex-1">
                  <span
                    className={`mx-auto mb-1 block h-2 rounded-full ${idx <= currentStep ? "bg-primary" : "bg-line"}`}
                  />
                  <span className={idx === currentStep ? "font-bold text-primary" : "text-ink-muted"}>{s.short}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* Món trong đơn */}
        <section className="rounded-2xl border border-line p-3">
          <ul className="divide-y divide-line">
            {order.lines.map((l, idx) => (
              <li key={idx} className="flex justify-between gap-3 py-2">
                <span>
                  {l.name} × {l.quantity} {l.unit}
                </span>
                <span className="font-medium">{formatVnd(l.quantity * l.unit_price)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t border-line pt-2 text-lg font-bold">
            <span>Tổng cộng</span>
            <span className={cancelled ? "text-ink-muted line-through" : "text-primary"}>{formatVnd(total)}</span>
          </p>
        </section>

        {/* Thông tin nhận hàng (hiện đầy đủ, không che) */}
        <section className="rounded-2xl border border-line p-3">
          <h2 className="mb-2 font-bold">Thông tin nhận hàng</h2>
          <dl className="space-y-1">
            <Row label="Tên" value={order.customer_name} />
            <Row label="Điện thoại" value={order.phone} />
            <Row label="Số phòng" value={order.room} />
            {order.note && <Row label="Ghi chú" value={order.note} />}
            {!cancelled && (
              <Row
                label="Thanh toán"
                value={
                  pay === "unpaid"
                    ? "Chưa trả"
                    : pay === "deposit"
                      ? `Đã cọc ${formatVnd(order.amount_paid)} (còn thiếu ${formatVnd(remaining)})`
                      : "Đã trả đủ"
                }
                warn={pay !== "paid"}
              />
            )}
          </dl>
        </section>

        {showPayment && <PaymentBlock shop={shop} remaining={remaining} code={order.code} />}

        {/* Sửa/hủy: điều kiện kiểm tra lại ở server khi bấm. Ẩn nút ở đây chỉ cho gọn */}
        {modifiable && (
          <section className="space-y-3">
            <p className="text-sm text-ink-muted">
              Bạn có thể sửa hoặc hủy đơn đến hết {formatDeadline(order.trip.closes_at)}.
            </p>
            <Link
              href={`/don/${order.token}/sua`}
              className="flex min-h-[52px] items-center justify-center rounded-2xl bg-primary font-bold text-white"
            >
              Sửa đơn
            </Link>
            <CancelButton token={order.token} />
          </section>
        )}

        {!modifiable && !cancelled && <ContactBox shop={shop} />}
      </div>
    </main>
  );
}

function Row({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-ink-muted">{label}</dt>
      <dd className={`text-right font-medium ${warn ? "text-warn" : ""}`}>{value}</dd>
    </div>
  );
}

// Khung liên hệ khi đơn đã chốt: tên, SĐT, Zalo lấy từ shop_settings, không ghi cứng
function ContactBox({ shop }: { shop: ShopSettings }) {
  return (
    <section className="rounded-2xl bg-contact-bg p-4">
      <p className="font-medium">
        Đơn đã chốt, cần thay đổi vui lòng liên hệ {shop.contact_name || shop.shop_name}
      </p>
      {(shop.contact_phone || shop.zalo_url) && (
        <div className="mt-3 flex gap-3">
          {shop.contact_phone && (
            <a
              href={`tel:${shop.contact_phone}`}
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-primary font-bold text-white"
            >
              Gọi
            </a>
          )}
          {shop.zalo_url && (
            <a
              href={shop.zalo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-primary font-bold text-primary"
            >
              Nhắn Zalo
            </a>
          )}
        </div>
      )}
    </section>
  );
}

// Khối chuyển khoản: QR tĩnh + số tiền còn thiếu + nội dung chuyển khoản là mã đơn
function PaymentBlock({ shop, remaining, code }: { shop: ShopSettings; remaining: number; code: string }) {
  return (
    <section className="space-y-3 rounded-2xl border border-primary bg-primary-soft p-4">
      <h2 className="font-bold">Chuyển khoản</h2>
      {shop.payment_qr_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={shop.payment_qr_url} alt="Mã QR chuyển khoản" className="mx-auto w-56 max-w-full rounded-xl bg-white" />
      )}
      <div className="space-y-1 text-sm">
        <p>
          <span className="text-ink-muted">Ngân hàng: </span>
          <span className="font-semibold">{shop.bank_name}</span>
        </p>
        <div className="flex items-center justify-between gap-3">
          <p>
            <span className="text-ink-muted">Số tài khoản: </span>
            <span className="text-base font-bold">{shop.bank_account_number}</span>
          </p>
          <CopyButton text={shop.bank_account_number ?? ""} />
        </div>
        {shop.bank_account_name && (
          <p>
            <span className="text-ink-muted">Chủ tài khoản: </span>
            <span className="font-semibold">{shop.bank_account_name}</span>
          </p>
        )}
      </div>
      <div className="flex items-center justify-between gap-3 rounded-xl bg-white p-3">
        <div>
          <p className="text-sm text-ink-muted">Số tiền còn thiếu</p>
          <p className="text-2xl font-bold text-primary">{formatVnd(remaining)}</p>
        </div>
        <CopyButton text={String(remaining)} />
      </div>
      <div className="flex items-center justify-between gap-3 rounded-xl bg-white p-3">
        <div>
          <p className="text-sm text-ink-muted">Nội dung chuyển khoản</p>
          <p className="text-2xl font-bold text-primary">{code}</p>
        </div>
        <CopyButton text={code} />
      </div>
    </section>
  );
}
