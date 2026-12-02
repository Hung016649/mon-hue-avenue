"use client";
import { useActionState, useState } from "react";
import { ImageField } from "@/components/image-field";
import { createItem, updateItem, type ItemFormState } from "./actions";

type Props = {
  tripId: string;
  edit?: { itemId: string; imageUrl: string | null };
  initial?: { name: string; short_name: string; description: string; price: string; unit: string; cost_price: string; is_active: boolean };
};

// Form thêm/sửa món (dùng chung). Ảnh được thu nhỏ ngay trên điện thoại trước khi gửi.
export function ItemForm({ tripId, edit, initial }: Props) {
  const [values, setValues] = useState(
    initial ?? { name: "", short_name: "", description: "", price: "", unit: "", cost_price: "", is_active: true },
  );
  const [state, formAction, isPending] = useActionState<ItemFormState, FormData>(
    edit ? updateItem.bind(null, tripId, edit.itemId) : createItem.bind(null, tripId),
    {},
  );
  const err = state.fieldErrors ?? {};
  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues({ ...values, [key]: e.target.value });

  return (
    <form action={formAction} className="space-y-4">
      <ImageField label="Ảnh món" currentUrl={edit?.imageUrl} maxSide={900} format="jpeg" hint="Ảnh sẽ tự thu nhỏ cho nhẹ." />

      <Field label="Tên món" error={err.name}>
        <input name="name" value={values.name} onChange={set("name")} maxLength={100} className="input" />
      </Field>
      <Field label="Tên ngắn (không bắt buộc)" error={err.short_name} hint="Dùng ở chỗ hẹp như danh sách giao, ví dụ “Nem chả”.">
        <input name="short_name" value={values.short_name} onChange={set("short_name")} maxLength={30} className="input" />
      </Field>
      <Field label="Mô tả (không bắt buộc)">
        <textarea name="description" value={values.description} onChange={set("description")} rows={2} maxLength={300} className="input" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Giá bán (đồng)" error={err.price}>
          <input name="price" inputMode="numeric" value={values.price} onChange={set("price")} placeholder="120000" className="input" />
        </Field>
        <Field label="Đơn vị" error={err.unit}>
          <input name="unit" value={values.unit} onChange={set("unit")} maxLength={30} placeholder="cây, hộp..." className="input" />
        </Field>
      </div>
      <Field label="Giá vốn dự kiến (đồng)" error={err.cost_price} hint="Để tính vốn và lãi từng món. Để trống nếu chưa biết.">
        <input name="cost_price" inputMode="numeric" value={values.cost_price} onChange={set("cost_price")} placeholder="80000" className="input" />
      </Field>

      <label className="flex min-h-[48px] items-center gap-3 rounded-xl bg-primary-soft px-3">
        <input
          type="checkbox"
          name="is_active"
          checked={values.is_active}
          onChange={(e) => setValues({ ...values, is_active: e.target.checked })}
          className="h-5 w-5"
        />
        <span className="font-medium">Đang bán (khách thấy món này)</span>
      </label>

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
        {isPending ? "Đang lưu..." : edit ? "Lưu món" : "Thêm món"}
      </button>
    </form>
  );
}

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-sm text-ink-muted">{hint}</span>}
      {error && (
        <span role="alert" className="mt-1 block text-sm font-medium text-warn">
          {error}
        </span>
      )}
    </label>
  );
}
