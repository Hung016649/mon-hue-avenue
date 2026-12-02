"use client";
import { useActionState, useState } from "react";
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_TEXT } from "@/lib/expense-labels";
import { createExpense, updateExpense, type ExpenseFormState } from "./actions";

type Props = {
  tripId: string;
  edit?: { expenseId: string };
  initial?: { category: string; amount: string; note: string };
};

// Form thêm/sửa một khoản chi phí
export function ExpenseForm({ tripId, edit, initial }: Props) {
  const [values, setValues] = useState(initial ?? { category: "", amount: "", note: "" });
  const [state, formAction, isPending] = useActionState<ExpenseFormState, FormData>(
    edit ? updateExpense.bind(null, tripId, edit.expenseId) : createExpense.bind(null, tripId),
    {},
  );
  const err = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Loại chi phí" error={err.category}>
        <select
          name="category"
          value={values.category}
          onChange={(e) => setValues({ ...values, category: e.target.value })}
          className="input"
        >
          <option value="">Chọn loại...</option>
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {EXPENSE_CATEGORY_TEXT[c]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Số tiền (đồng)" error={err.amount}>
        <input
          name="amount"
          inputMode="numeric"
          value={values.amount}
          onChange={(e) => setValues({ ...values, amount: e.target.value })}
          placeholder="150000"
          className="input"
        />
      </Field>
      <Field label="Ghi chú (không bắt buộc)">
        <input
          name="note"
          value={values.note}
          onChange={(e) => setValues({ ...values, note: e.target.value })}
          maxLength={200}
          className="input"
        />
      </Field>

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
        {isPending ? "Đang lưu..." : edit ? "Lưu chi phí" : "Thêm chi phí"}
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
