"use client";
// Client Component = chạy ở TRÌNH DUYỆT (có useState, bấm nút, gõ chữ), giống JavaScript trong trang PHP.
// useState giữ dữ liệu đang thay đổi (giỏ hàng); khi đổi, React tự vẽ lại phần giao diện liên quan.

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { ShopHeader } from "@/components/shop-header";
import { formatDay, formatDeadline, formatTimeLeft, formatVnd } from "@/lib/format";
import { updateOrder } from "@/app/don/[token]/sua/actions";
import { placeOrder, type PlaceOrderState } from "./actions";

type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  unit: string;
  imageUrl: string | null;
};

// Chế độ sửa đơn: có `edit` thì form điền sẵn dữ liệu đơn và gọi updateOrder thay vì placeOrder
type EditInfo = {
  token: string;
  code: string;
  phone: string; // chỉ để hiển thị, không đổi được
  initialCart: Record<string, number>;
  initialForm: { name: string; room: string; note: string };
};

type Props = {
  shopName: string;
  trip: { slug: string; name: string; closesAt: string; deliveryDate: string | null };
  items: MenuItem[];
  edit?: EditInfo;
};

const MAX_QUANTITY = 99;
const CART_HASH = "#gio-hang";
const initialState: PlaceOrderState = {};

export function OrderForm({ shopName, trip, items, edit }: Props) {
  // Giỏ hàng: { idMón: số lượng }, chỉ giữ món có số lượng > 0
  const [cart, setCart] = useState<Record<string, number>>(edit?.initialCart ?? {});
  const [view, setView] = useState<"menu" | "cart">("menu");

  // Màn giỏ hàng có "một bước lịch sử" riêng (đường dẫn thêm #gio-hang). Nhờ vậy nút Back (trên thanh đầu trang hoặc
  // nút Back của điện thoại) chỉ đưa bạn từ giỏ hàng về menu, giỏ vẫn còn, thay vì rời hẳn trang và mất giỏ.
  useEffect(() => {
    const onPopState = () => setView(window.location.hash === CART_HASH ? "cart" : "menu");
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  function openCart() {
    window.history.pushState(null, "", CART_HASH);
    setView("cart");
  }
  function closeCart() {
    // Đang ở bước #gio-hang thì lùi một bước lịch sử (popstate sẽ đưa về menu); không thì đổi thẳng
    if (window.location.hash === CART_HASH) window.history.back();
    else setView("menu");
  }
  const [form, setForm] = useState({
    name: edit?.initialForm.name ?? "",
    phone: "",
    room: edit?.initialForm.room ?? "",
    note: edit?.initialForm.note ?? "",
  });
  // useActionState nối form với Server Action: state là kết quả (lỗi) server trả về, isPending = đang gửi
  // bind(null, token) gắn sẵn token làm tham số đầu của updateOrder, phần còn lại giống placeOrder
  const [state, formAction, isPending] = useActionState(
    edit ? updateOrder.bind(null, edit.token) : placeOrder,
    initialState,
  );

  const lines = items.filter((i) => (cart[i.id] ?? 0) > 0);
  const totalQty = lines.length;
  const total = lines.reduce((sum, i) => sum + i.price * cart[i.id], 0);

  function changeQty(id: string, delta: number) {
    setCart((prev) => {
      const next = Math.min(MAX_QUANTITY, Math.max(0, (prev[id] ?? 0) + delta));
      const copy = { ...prev };
      if (next === 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });
  }

  // ---------- Màn 2: giỏ hàng + thông tin nhận hàng ----------
  if (view === "cart") {
    const err = state.fieldErrors ?? {};
    return (
      <main className="pb-8">
        <ShopHeader shopName={shopName} />
        <div className="px-4">
          <button
            type="button"
            onClick={closeCart}
            className="mb-3 inline-flex min-h-[44px] items-center font-medium text-primary"
          >
            ← Quay lại menu
          </button>
          <h1 className="text-xl font-bold">{edit ? `Sửa đơn ${edit.code}` : "Giỏ hàng"}</h1>

          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
            {lines.map((i) => (
              <li key={i.id} className="flex items-center justify-between gap-3 p-3">
                <div>
                  <p className="font-medium">{i.name}</p>
                  <p className="text-sm text-ink-muted">
                    {cart[i.id]} {i.unit} × {formatVnd(i.price)}
                  </p>
                </div>
                <p className="font-semibold">{formatVnd(i.price * cart[i.id])}</p>
              </li>
            ))}
            <li className="flex items-center justify-between p-3 text-lg font-bold">
              <span>Tổng cộng</span>
              <span className="text-primary">{formatVnd(total)}</span>
            </li>
          </ul>

          <form action={formAction} className="mt-6 space-y-4">
            <h2 className="text-lg font-bold">Thông tin nhận hàng</h2>

            {/* Dữ liệu gửi lên server: slug chuyến + giỏ hàng (chỉ id và số lượng, giá lấy lại ở server) */}
            {!edit && <input type="hidden" name="slug" value={trip.slug} />}
            <input
              type="hidden"
              name="cart"
              value={JSON.stringify(lines.map((i) => ({ itemId: i.id, quantity: cart[i.id] })))}
            />

            <Field label="Tên của bạn" error={err.name}>
              <input
                name="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                autoComplete="name"
                maxLength={100}
                className="input"
              />
            </Field>
            {edit ? (
              // Sửa đơn: SĐT chỉ để xem, không đổi (vì là khóa tra cứu)
              <div>
                <span className="mb-1 block text-sm font-medium">Số điện thoại</span>
                <p className="input flex items-center bg-primary-soft">{edit.phone}</p>
                <span className="mt-1 block text-sm text-ink-muted">Không đổi được số điện thoại.</span>
              </div>
            ) : (
              <Field label="Số điện thoại" error={err.phone}>
                <input
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  autoComplete="tel"
                  className="input"
                />
              </Field>
            )}
            <Field label="Số phòng" error={err.room}>
              <input
                name="room"
                value={form.room}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                maxLength={20}
                className="input"
              />
            </Field>
            <Field label="Ghi chú (không bắt buộc)">
              <textarea
                name="note"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                rows={3}
                maxLength={500}
                className="input"
              />
            </Field>

            <p className="rounded-xl bg-primary-soft p-3 text-sm text-ink-muted">
              Thanh toán sau khi nhận hàng, bạn có thể chuyển khoản hoặc trả tiền mặt.
            </p>

            {state.error && (
              <p role="alert" className="rounded-xl bg-contact-bg p-3 text-sm font-medium text-warn">
                {state.error}
              </p>
            )}

            <button
              type="submit"
              disabled={isPending || lines.length === 0}
              className="min-h-[52px] w-full rounded-2xl bg-primary text-base font-bold text-white disabled:opacity-60"
            >
              {isPending
                ? edit
                  ? "Đang lưu..."
                  : "Đang đặt hàng..."
                : edit
                  ? `Lưu thay đổi · ${formatVnd(total)}`
                  : `Đặt hàng · ${formatVnd(total)}`}
            </button>
          </form>
        </div>
      </main>
    );
  }

  // ---------- Màn 1: menu ----------
  return (
    <main className={totalQty > 0 ? "pb-28" : "pb-8"}>
      <ShopHeader shopName={shopName} subtitle="Đồ Huế xách tay về Sài Gòn" />
      <div className="px-4">
        {edit && (
          <Link href={`/don/${edit.token}`} className="mb-1 inline-flex min-h-[44px] items-center font-medium text-primary">
            ← Không sửa nữa
          </Link>
        )}
        <h1 className="text-xl font-bold">{edit ? `Sửa đơn ${edit.code}` : trip.name}</h1>
        {edit && (
          <p className="mt-1 text-sm text-ink-muted">
            Món đã đặt giữ giá lúc đặt; món thêm mới tính theo giá hiện tại.
          </p>
        )}
        <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl bg-primary-soft p-3 text-sm">
          <div>
            <p className="text-ink-muted">Chốt đơn</p>
            <p className="font-semibold text-warn">{formatDeadline(trip.closesAt)}</p>
          </div>
          <div>
            <p className="text-ink-muted">Giao ở Sài Gòn</p>
            <p className="font-semibold">{formatDay(trip.deliveryDate) || "Sẽ báo sau"}</p>
          </div>
          <p className="col-span-2 font-medium text-primary">{formatTimeLeft(trip.closesAt)}</p>
        </div>

        {!edit && (
          <Link href="/tra-cuu" className="mt-3 inline-flex min-h-[44px] items-center font-medium text-primary underline">
            Đã đặt rồi? Xem hoặc sửa đơn
          </Link>
        )}

        <h2 className="mt-2 text-lg font-bold">Menu chuyến này</h2>
        {items.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-primary-soft p-4">Chuyến này chưa có món nào.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {items.map((i) => {
              const qty = cart[i.id] ?? 0;
              return (
                <li key={i.id} className="flex gap-3 rounded-2xl border border-line p-3">
                  {i.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={i.imageUrl} alt={i.name} className="h-[88px] w-[88px] shrink-0 rounded-xl object-cover" />
                  ) : (
                    <div className="flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-xl bg-primary-soft text-xs text-ink-muted">
                      Ảnh món
                    </div>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="font-semibold">{i.name}</p>
                    {i.description && <p className="text-sm text-ink-muted">{i.description}</p>}
                    <p className="mt-1 font-bold text-primary">
                      {formatVnd(i.price)} <span className="text-sm font-normal text-ink-muted">/ {i.unit}</span>
                    </p>
                    <div className="mt-auto flex items-center justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => changeQty(i.id, -1)}
                        disabled={qty === 0}
                        aria-label={`Giảm ${i.name}`}
                        className="h-11 w-11 rounded-full border border-line text-xl font-bold disabled:opacity-40"
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-lg font-semibold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => changeQty(i.id, 1)}
                        aria-label={`Thêm ${i.name}`}
                        className="h-11 w-11 rounded-full bg-primary text-xl font-bold text-white"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Thanh giỏ hàng cố định ở đáy màn hình (trong khung tối đa 480px) */}
      {totalQty > 0 && (
        <div className="fixed bottom-0 left-1/2 w-full max-w-[480px] -translate-x-1/2 border-t border-line bg-white p-3">
          <button
            type="button"
            onClick={openCart}
            className="flex min-h-[52px] w-full items-center justify-between rounded-2xl bg-primary px-4 text-white"
          >
            <span className="text-sm">{totalQty} món trong giỏ</span>
            <span className="font-bold">{formatVnd(total)} · Xem giỏ hàng</span>
          </button>
        </div>
      )}
    </main>
  );
}

// Một ô nhập: nhãn ở trên, lỗi (nếu có) ở dưới
function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {error && (
        <span role="alert" className="mt-1 block text-sm font-medium text-warn">
          {error}
        </span>
      )}
    </label>
  );
}
