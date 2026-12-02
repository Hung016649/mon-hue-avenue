"use server";
// Lưu cấu hình shop (bảng shop_settings, luôn đúng 1 dòng id = 1).
// Tên liên hệ, SĐT, Zalo, thông tin thanh toán lấy từ đây, không ghi cứng trong code.

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteImageByUrl, saveImage } from "@/lib/upload";

export type SettingsFormState = {
  error?: string;
  saved?: boolean;
  fieldErrors?: {
    shop_name?: string;
    contact_name?: string;
    contact_phone?: string;
    zalo_url?: string;
    bank_name?: string;
    bank_account_number?: string;
    bank_account_name?: string;
  };
};

export async function saveSettings(_prev: SettingsFormState, formData: FormData): Promise<SettingsFormState> {
  await requireAdmin();

  const text = (key: string) => String(formData.get(key) ?? "").trim();
  const shopName = text("shop_name");
  const contactName = text("contact_name");
  const phoneRaw = text("contact_phone");
  const zaloUrl = text("zalo_url");
  const bankName = text("bank_name");
  const accountRaw = text("bank_account_number");
  const accountName = text("bank_account_name");

  const fieldErrors: NonNullable<SettingsFormState["fieldErrors"]> = {};
  if (!shopName) fieldErrors.shop_name = "Vui lòng nhập tên shop";
  else if (shopName.length > 60) fieldErrors.shop_name = "Tên shop tối đa 60 ký tự";
  if (contactName.length > 60) fieldErrors.contact_name = "Tối đa 60 ký tự";

  // SĐT liên hệ dùng cho nút Gọi (tel:), nên chỉ giữ chữ số và dấu + đầu
  const phone = phoneRaw.replace(/[\s().-]/g, "");
  if (phone && !/^\+?\d{8,15}$/.test(phone)) fieldErrors.contact_phone = "Số điện thoại chưa đúng (ví dụ 0900 000 000)";

  // Link Zalo được gắn vào nút bấm của khách, nên chỉ nhận http/https (chặn kiểu javascript:...)
  if (zaloUrl) {
    try {
      const u = new URL(zaloUrl);
      if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error();
    } catch {
      fieldErrors.zalo_url = "Link Zalo phải bắt đầu bằng https:// (ví dụ https://zalo.me/0900000000)";
    }
  }

  if (bankName.length > 60) fieldErrors.bank_name = "Tối đa 60 ký tự";
  const account = accountRaw.replace(/\s/g, "");
  if (account && !/^\d{6,20}$/.test(account)) fieldErrors.bank_account_number = "Số tài khoản chỉ gồm chữ số (6 đến 20 số)";
  if (accountName.length > 60) fieldErrors.bank_account_name = "Tối đa 60 ký tự";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  const supabase = createAdminClient();
  const { data: current } = await supabase.from("shop_settings").select("payment_qr_url").eq("id", 1).single();
  const oldQr = (current?.payment_qr_url as string | null) ?? null;

  // Ảnh QR: chọn ảnh mới thì thay; tick "Xóa ảnh" thì bỏ; không làm gì thì giữ
  let qrUrl = oldQr;
  const file = formData.get("payment_qr");
  if (file instanceof File && file.size > 0) {
    const saved = await saveImage(file, "shop");
    if ("error" in saved) return { error: saved.error };
    qrUrl = saved.url;
  } else if (formData.get("remove_payment_qr") === "on") {
    qrUrl = null;
  }

  const { error } = await supabase
    .from("shop_settings")
    .update({
      shop_name: shopName,
      contact_name: contactName || null,
      contact_phone: phone || null,
      zalo_url: zaloUrl || null,
      payment_qr_url: qrUrl,
      bank_name: bankName || null,
      bank_account_number: account || null,
      bank_account_name: accountName || null,
    })
    .eq("id", 1);
  if (error) {
    if (qrUrl !== oldQr) await deleteImageByUrl(qrUrl);
    return { error: "Có lỗi khi lưu cấu hình, bạn thử lại nhé." };
  }
  if (qrUrl !== oldQr) await deleteImageByUrl(oldQr);

  revalidatePath("/quan-ly/cau-hinh");
  return { saved: true };
}
