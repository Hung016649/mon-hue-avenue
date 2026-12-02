"use client";
import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={formAction} className="space-y-4">
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Email</span>
        <input name="email" type="email" autoComplete="username" required className="input" />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Mật khẩu</span>
        <input name="password" type="password" autoComplete="current-password" required className="input" />
      </label>

      {state.error && (
        <p role="alert" className="rounded-xl bg-contact-bg p-3 text-sm font-medium text-warn">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="min-h-[52px] w-full rounded-2xl bg-primary text-base font-bold text-white disabled:opacity-60"
      >
        {isPending ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>
    </form>
  );
}
