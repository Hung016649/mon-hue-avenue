"use client";
import { useActionState } from "react";
import { lookupOrder, type LookupState } from "./actions";

export function LookupForm({ contactName, zaloUrl }: { contactName: string; zaloUrl: string | null }) {
  const [state, formAction, isPending] = useActionState<LookupState, FormData>(lookupOrder, {});

  return (
    <>
      <form action={formAction} className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Số điện thoại</span>
          <input name="phone" type="tel" inputMode="tel" autoComplete="tel" required className="input" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Mã đơn</span>
          <input name="code" placeholder="HUE-0142" autoCapitalize="characters" required className="input" />
        </label>
        <button
          type="submit"
          disabled={isPending}
          className="min-h-[52px] w-full rounded-2xl bg-primary text-base font-bold text-white disabled:opacity-60"
        >
          {isPending ? "Đang tìm..." : "Xem đơn"}
        </button>
      </form>

      {/* Chỉ hiện sau khi tra cứu sai */}
      {state.notFound && (
        <div role="alert" className="mt-4 rounded-2xl bg-contact-bg p-4">
          <p className="font-bold text-warn">Không tìm thấy đơn?</p>
          <p className="mt-1 text-sm">
            Kiểm tra lại số điện thoại và mã đơn. Nếu vẫn không được, vui lòng liên hệ {contactName}
            {zaloUrl ? (
              <>
                {" "}qua{" "}
                <a href={zaloUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">
                  Zalo
                </a>
              </>
            ) : null}
            .
          </p>
        </div>
      )}
    </>
  );
}
