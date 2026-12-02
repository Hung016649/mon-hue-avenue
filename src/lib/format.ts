// Định dạng tiền và ngày giờ. Server chạy giờ UTC nên luôn ép múi giờ Việt Nam.
const TIMEZONE = "Asia/Ho_Chi_Minh";

/** 330000 -> "330.000đ" (tiền lưu là số nguyên đồng) */
export function formatVnd(amount: number): string {
  return new Intl.NumberFormat("vi-VN").format(amount) + "đ";
}

/** Lấy từng phần (ngày, tháng, giờ, phút) của một thời điểm theo giờ Việt Nam */
function vnParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { day: get("day"), month: get("month"), hour: get("hour"), minute: get("minute") };
}

/** "2026-12-10T13:00:00Z" -> "20:00, 10/12" (giờ Việt Nam) */
export function formatDeadline(iso: string): string {
  const p = vnParts(new Date(iso));
  return `${p.hour}:${p.minute}, ${p.day}/${p.month}`;
}

/** Cột kiểu date ("2026-12-14") -> "14/12". Không đổi múi giờ vì đây chỉ là ngày. */
export function formatDay(dateStr: string | null): string {
  if (!dateStr) return "";
  const [, month, day] = dateStr.split("-");
  return `${day}/${month}`;
}

/** Còn bao lâu đến hạn chốt, ngắn gọn: "Còn 9 ngày", "Còn 5 giờ", hoặc "Đã hết hạn chốt" */
export function formatTimeLeftShort(closesAtIso: string, now: Date = new Date()): string {
  const ms = new Date(closesAtIso).getTime() - now.getTime();
  if (ms <= 0) return "Đã hết hạn chốt";
  const hours = ms / 3_600_000;
  if (hours < 24) return `Còn ${Math.max(1, Math.ceil(hours))} giờ`;
  return `Còn ${Math.ceil(hours / 24)} ngày`;
}

/** Còn bao lâu đến hạn chốt, cho khách: "Còn 9 ngày để đặt" */
export function formatTimeLeft(closesAtIso: string, now: Date = new Date()): string {
  const short = formatTimeLeftShort(closesAtIso, now);
  return short.startsWith("Còn") ? `${short} để đặt` : short;
}

/** Thời điểm (UTC) -> giá trị cho ô <input type="datetime-local"> theo GIỜ VIỆT NAM: "2026-12-10T20:00" */
export function toVnInputValue(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** Ngược lại: giá trị ô datetime-local (hiểu là giờ Việt Nam) -> chuỗi ISO UTC để lưu timestamptz. Sai định dạng thì trả null. */
export function fromVnInputValue(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+07:00`); // Việt Nam luôn UTC+7, không có giờ mùa hè
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** 23.5 -> "23,5%" (một chữ số thập phân, dấu phẩy kiểu Việt Nam) */
export function formatPercent(value: number): string {
  return new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 }).format(value) + "%";
}
