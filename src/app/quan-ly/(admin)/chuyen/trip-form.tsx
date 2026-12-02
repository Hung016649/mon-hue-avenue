"use client";
import { useActionState, useState } from "react";
import { createTrip, updateTrip, type TripFormState } from "./actions";

type Props = {
  // Có `edit` thì là sửa chuyến, không có thì là tạo mới
  edit?: { id: string; status: "draft" | "open" };
  initial?: { name: string; depart_date: string; closes_at: string; delivery_date: string; note: string };
  copyOptions?: { id: string; name: string }[]; // chuyến trước để sao chép menu (chỉ khi tạo mới)
  initialCopyFrom?: string; // chọn sẵn chuyến để sao chép menu (khi bấm "Sao chép chuyến")
};

export function TripForm({ edit, initial, copyOptions = [], initialCopyFrom = "" }: Props) {
  // Giữ giá trị đã gõ trong state để không mất khi server báo lỗi
  const [values, setValues] = useState(
    initial ?? { name: "", depart_date: "", closes_at: "", delivery_date: "", note: "" },
  );
  const [copyFrom, setCopyFrom] = useState(initialCopyFrom);
  const [state, formAction, isPending] = useActionState<TripFormState, FormData>(
    edit ? updateTrip.bind(null, edit.id) : createTrip,
    {},
  );
  const err = state.fieldErrors ?? {};
  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues({ ...values, [key]: e.target.value });

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Tên chuyến" error={err.name}>
        <input name="name" value={values.name} onChange={set("name")} maxLength={100} className="input" />
      </Field>
      <Field label="Ngày đi Huế" error={err.depart_date}>
        <input name="depart_date" type="date" value={values.depart_date} onChange={set("depart_date")} className="input" />
      </Field>
      <Field label="Hạn chốt đơn (giờ Việt Nam)" error={err.closes_at}>
        <input name="closes_at" type="datetime-local" value={values.closes_at} onChange={set("closes_at")} className="input" />
      </Field>
      <Field label="Ngày giao ở Sài Gòn" error={err.delivery_date}>
        <input name="delivery_date" type="date" value={values.delivery_date} onChange={set("delivery_date")} className="input" />
      </Field>

      {!edit && copyOptions.length > 0 && (
        <Field label="Sao chép menu từ chuyến trước">
          <select name="copy_from" value={copyFrom} onChange={(e) => setCopyFrom(e.target.value)} className="input">
            <option value="">Không sao chép (menu trống)</option>
            {copyOptions.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </Field>
      )}

      <Field label="Ghi chú (không bắt buộc)">
        <textarea name="note" value={values.note} onChange={set("note")} rows={3} maxLength={1000} className="input" />
      </Field>

      <p className="rounded-xl bg-primary-soft p-3 text-sm text-ink-muted">
        Hết hạn chốt, khách không đặt hay sửa đơn được nữa.
      </p>

      {state.error && (
        <p role="alert" className="rounded-xl bg-contact-bg p-3 text-sm font-medium text-warn">
          {state.error}
        </p>
      )}

      <div className="space-y-3">
        {edit ? (
          <>
            {edit.status === "draft" && (
              <button
                type="submit"
                name="intent"
                value="publish"
                disabled={isPending}
                className="min-h-[52px] w-full rounded-2xl bg-primary font-bold text-white disabled:opacity-60"
              >
                Lưu và mở đặt hàng
              </button>
            )}
            <button
              type="submit"
              name="intent"
              value="save"
              disabled={isPending}
              className={`min-h-[52px] w-full rounded-2xl font-bold disabled:opacity-60 ${
                edit.status === "draft" ? "border border-primary text-primary" : "bg-primary text-white"
              }`}
            >
              {edit.status === "draft" ? "Lưu nháp" : "Lưu thay đổi"}
            </button>
          </>
        ) : (
          <>
            <button
              type="submit"
              name="intent"
              value="open"
              disabled={isPending}
              className="min-h-[52px] w-full rounded-2xl bg-primary font-bold text-white disabled:opacity-60"
            >
              Tạo chuyến
            </button>
            <button
              type="submit"
              name="intent"
              value="draft"
              disabled={isPending}
              className="min-h-[52px] w-full rounded-2xl border border-primary font-bold text-primary disabled:opacity-60"
            >
              Lưu nháp
            </button>
          </>
        )}
      </div>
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
