/** Chuẩn hóa SĐT về dạng chỉ có chữ số, bắt đầu bằng 0 (+84912345123 -> 0912345123). Sai thì trả null. */
export function normalizePhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("84") && digits.length === 11) digits = "0" + digits.slice(2);
  return /^0\d{9}$/.test(digits) ? digits : null;
}

/** "0912345123" -> "0912 345 123" (chỉ để hiển thị cho dễ đọc; lưu vẫn là chữ số liền) */
export function formatPhone(digits: string): string {
  return /^0\d{9}$/.test(digits) ? `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}` : digits;
}
