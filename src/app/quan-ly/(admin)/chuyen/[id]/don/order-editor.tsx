"use client";
// Form đơn của admin, dùng chung cho SỬA đơn (màn 6) và THÊM đơn thủ công.
// Giỏ hàng là các hàng món có nút +/−; số lượng 0 nghĩa là món không có trong đơn.

import { useActionState, useRef, useState } from "react";
import { formatVnd } from "@/lib/format";
import { ORDER_STATUSES, ORDER_STATUS_TEXT, paymentStatus, type OrderStatus } from "@/lib/order-labels";
import { createManualOrder, updateOrderAsAdmin, type AdminOrderFormState } from "./actions";

export type EditorItem = { id: string; name: string; unit: string; price: number; active: boolean };

type Props = {
  mode: "create" | "edit";
  tripId: string;
  orderId?: string;
  items: EditorItem[];
  initial: {
    name: string;
    phone: string;
    room: string;
    note: string;
    status: OrderStatus;
    amountPaid: string;
    cart: Record<string, number>;
  };
};

const MAX_QUANTITY = 99;

export function OrderEditor({ mode, tripId, orderId, items, initial }: Props) {
  const edit = mode === "edit";
  const [values, setValues] = useState({ name: initial.name, phone: initial.phone, room: initial.room, note: initial.note });
  const [status, setStatus] = useState<OrderStatus>(initial.status);
  const [amountPaid, setAmountPaid] = useState(initial.amountPaid);
  const [cart, setCart] = useState<Record<string, number>>(initial.cart);
  const paidInputRef = useRef<HTMLInputElement>(null);

  const [state, formAction, isPending] = useActionState<AdminOrderFormState, FormData>(
    edit ? updateOrderAsAdmin.bind(null, tripId, orderId!) : createManualOrder.bind(null, tripId),
    {},
  );
  const err = state.fieldErrors ?? {};
  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues({ ...values, [key]: e.target.value });

  const lines = items.filter((i) => (cart[i.id] ?? 0) > 0);
  const total = lines.reduce((sum, i) => sum + i.price * cart[i.id], 0);
  const paid = Number(amountPaid.replace(/[.,\s]|đ/g, "")) || 0;
  const pay = paymentStatus(paid, total);

  function changeQty(id: string, delta: number) {
    setCart((prev) => {
      const next = Math.min(MAX_QUANTITY, Math.max(0, (prev[id] ?? 0) + delta));
      const copy = { ...prev };
      if (next === 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });
  }

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="cart" value={JSON.stringify(lines.map((i) => ({ itemId: i.id, quantity: cart[i.id] })))} />

      <section className="space-y-4">
        <Field label="Tên khách" error={err.name}>
          <input name="name" value={values.name} onChange={set("name")} maxLength={100} className="input" />
        </Field>
        <Field label="Số điện thoại" error={err.phone}>
          <input name="phone" type="tel" inputMode="tel" value={values.phone} onChange={set("phone")} className="input" />
        </Field>
        <Field label="Số phòng" error={err.room}>
          <input name="room" value={values.room} onChange={set("room")} maxLength={20} className="input" />
        </Field>
        <Field label="Ghi chú (không bắt buộc)">
          <textarea name="note" value={values.note} onChange={set("note")} rows={2} maxLength={500} className="input" />
        </Field>
      </section>

      {edit && (
        <section>
          <h2 className="mb-2 font-bold">Trạng thái đơn</h2>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Trạng thái đơn">
            {ORDER_STATUSES.map((s) => (
              <label key={s} className="cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value={s}
                  checked={status === s}
                  onChange={() => setStatus(s)}
                  className="peer sr-only"
                />
                <span className="flex min-h-[44px] items-center rounded-xl border border-line px-3 text-sm font-semibold peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-primary">
                  {ORDER_STATUS_TEXT[s]}
                </span>
              </label>
            ))}
          </div>
        </section>
      )}

      {edit && (
        <section className="space-y-3">
          <h2 className="font-bold">Thanh toán</h2>
          {/* Ba nút chỉ là phím tắt điền số tiền; trạng thái thanh toán tự suy ra từ số tiền (mục 6) */}
          <div className="grid grid-cols-3 gap-2">
            <button type="button" onClick={() => setAmountPaid("0")} className={shortcut(pay === "unpaid")}>
              Chưa trả
            </button>
            <button
              type="button"
              onClick={() => {
                if (pay !== "deposit") setAmountPaid("");
                paidInputRef.current?.focus();
              }}
              className={shortcut(pay === "deposit")}
            >
              Đã cọc
            </button>
            <button type="button" onClick={() => setAmountPaid(String(total))} className={shortcut(pay === "paid")}>
              Đã trả đủ
            </button>
          </div>
          <Field label="Số tiền đã trả (đồng)" error={err.amount_paid}>
            <input
              ref={paidInputRef}
              name="amount_paid"
              inputMode="numeric"
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              className="input"
            />
          </Field>
          <p className="text-sm">
            <span className="text-ink-muted">Còn thiếu: </span>
            <span className="font-semibold">{formatVnd(Math.max(0, total - paid))}</span>
            <span className="text-ink-muted"> · </span>
            <span className="font-semibold text-warn">
              {pay === "unpaid" ? "Chưa trả" : pay === "deposit" ? "Đã cọc" : "Đã trả đủ"}
            </span>
          </p>
        </section>
      )}

      <section>
        <h2 className="mb-2 font-bold">{edit ? "Món trong đơn" : "Chọn món"}</h2>
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {items.map((i) => {
            const qty = cart[i.id] ?? 0;
            return (
              <li key={i.id} className="flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="font-medium">
                    {i.name}
                    {!i.active && <span className="ml-2 text-xs font-semibold text-ink-muted">(đang ẩn)</span>}
                  </p>
                  <p className="text-sm text-ink-muted">
                    {formatVnd(i.price)} / {i.unit}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => changeQty(i.id, -1)}
                    disabled={qty === 0}
                    aria-label={`Giảm ${i.name}`}
                    className="h-11 w-11 rounded-full border border-line text-xl font-bold disabled:opacity-40"
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-semibold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => changeQty(i.id, 1)}
                    aria-label={`Thêm ${i.name}`}
                    className="h-11 w-11 rounded-full bg-primary text-xl font-bold text-white"
                  >
                    +
                  </button>
                </div>
              </li>
            );
          })}
          <li className="flex items-center justify-between p-3 text-lg font-bold">
            <span>Tổng cộng</span>
            <span className="text-primary">{formatVnd(total)}</span>
          </li>
        </ul>
        {edit && (
          <p className="mt-2 text-sm text-ink-muted">Món đã đặt giữ giá lúc đặt; món thêm mới tính giá hiện tại.</p>
        )}
      </section>

      {state.error && (
        <p role="alert" className="rounded-xl bg-contact-bg p-3 text-sm font-medium text-warn">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="min-h-[52px] w-full rounded-2xl bg-primary font-bold text-white disabled:opacity-60"
      >
        {isPending ? "Đang lưu..." : edit ? "Lưu thay đổi" : "Thêm đơn"}
      </button>
    </form>
  );
}

function shortcut(active: boolean) {
  return `min-h-[44px] rounded-xl border text-sm font-semibold ${
    active ? "border-primary bg-primary-soft text-primary" : "border-line"
  }`;
}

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
