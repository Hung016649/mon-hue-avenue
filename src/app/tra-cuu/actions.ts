"use server";
// Tra cứu đơn: phải nhập ĐỦ cả SĐT và mã đơn. Đúng thì chuyển tới trang đơn (/don/<token>).

import { redirect } from "next/navigation";
import { normalizeOrderCode } from "@/lib/orders";
import { normalizePhone } from "@/lib/phone";
import { createAdminClient } from "@/lib/supabase/admin";

export type LookupState = { notFound?: boolean };

export async function lookupOrder(_prev: LookupState, formData: FormData): Promise<LookupState> {
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const code = normalizeOrderCode(String(formData.get("code") ?? ""));
  if (!phone || !code) return { notFound: true };

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("orders")
    .select("token")
    .eq("phone", phone)
    .eq("code", code)
    .maybeSingle();
  if (!data) return { notFound: true };

  redirect(`/don/${data.token}`);
}
