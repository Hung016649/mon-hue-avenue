"use client";
import { useActionState, useState } from "react";
import { ImageField } from "@/components/image-field";
import type { ShopSettings } from "@/lib/types";
import { saveSettings, type SettingsFormState } from "./actions";

export function SettingsForm({ initial }: { initial: ShopSettings }) {
  const [values, setValues] = useState({
    shop_name: initial.shop_name ?? "",
    contact_name: initial.contact_name ?? "",
    contact_phone: initial.contact_phone ?? "",
    zalo_url: initial.zalo_url ?? "",
    bank_name: initial.bank_name ?? "",
    bank_account_number: initial.bank_account_number ?? "",
    bank_account_name: initial.bank_account_name ?? "",
  });
  const [state, formAction, isPending] = useActionState<SettingsFormState, FormData>(saveSettings, {});
  const err = state.fieldErrors ?? {};
  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues({ ...values, [key]: e.target.value });

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Tên shop" error={err.shop_name}>
        <input name="shop_name" value={values.shop_name} onChange={set("shop_name")} maxLength={60} className="input" />
      </Field>
      <Field label="Tên liên hệ" error={err.contact_name}>
        <input name="contact_name" value={values.contact_name} onChange={set("contact_name")} maxLength={60} className="input" />
      </Field>
      <Field label="Số điện thoại liên hệ" error={err.contact_phone}>
        <input name="contact_phone" type="tel" inputMode="tel" value={values.contact_phone} onChange={set("contact_phone")} className="input" />
      </Field>
      <Field label="Link Zalo" error={err.zalo_url}>
        <input name="zalo_url" type="url" inputMode="url" value={values.zalo_url} onChange={set("zalo_url")} placeholder="https://zalo.me/..." className="input" />
      </Field>
      <p className="rounded-xl bg-primary-soft p-3 text-sm text-ink-muted">
        Dùng cho dòng “Đơn đã chốt, cần thay đổi vui lòng liên hệ...” và nút Gọi, Nhắn Zalo trên trang đơn của khách.
      </p>

      <h2 className="pt-2 text-lg font-bold">Thanh toán</h2>
      <ImageField
        name="payment_qr"
        label="Ảnh mã QR chuyển khoản"
        currentUrl={initial.payment_qr_url}
        maxSide={900}
        format="png"
        hint="Khách thấy ảnh này ở trang đơn khi hàng sẵn sàng giao."
      />
      <Field label="Tên ngân hàng" error={err.bank_name}>
        <input name="bank_name" value={values.bank_name} onChange={set("bank_name")} maxLength={60} className="input" />
      </Field>
      <Field label="Số tài khoản" error={err.bank_account_number}>
        <input name="bank_account_number" inputMode="numeric" value={values.bank_account_number} onChange={set("bank_account_number")} className="input" />
      </Field>
      <Field label="Tên chủ tài khoản" error={err.bank_account_name}>
        <input name="bank_account_name" value={values.bank_account_name} onChange={set("bank_account_name")} maxLength={60} className="input" />
      </Field>
      <p className="rounded-xl bg-primary-soft p-3 text-sm text-ink-muted">
        Khối chuyển khoản chỉ hiện cho khách khi đã nhập tên ngân hàng và số tài khoản.
      </p>

      {state.error && (
        <p role="alert" className="rounded-xl bg-contact-bg p-3 text-sm font-medium text-warn">
          {state.error}
        </p>
      )}
      {state.saved && (
        <p role="status" className="rounded-xl bg-primary-soft p-3 text-sm font-semibold text-primary">
          Đã lưu cấu hình.
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="min-h-[52px] w-full rounded-2xl bg-primary font-bold text-white disabled:opacity-60"
      >
        {isPending ? "Đang lưu..." : "Lưu cấu hình"}
      </button>
    </form>
  );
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
