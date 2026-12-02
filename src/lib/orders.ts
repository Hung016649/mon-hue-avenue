import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { getShopSettings } from "@/lib/shop";
import { isTripOrderable } from "@/lib/trips";
import { paymentStatus, type OrderStatus, type PaymentStatus } from "@/lib/order-labels";
import type { TripStatus } from "@/lib/types";

// Nhãn và hàm thuần nằm ở order-labels.ts (dùng được ở trình duyệt); xuất lại ở đây cho code cũ
export { paymentStatus };
export type { OrderStatus, PaymentStatus };

export type OrderDetail = {
  id: string;
  trip_id: string;
  code: string;
  token: string;
  customer_name: string;
  phone: string;
  room: string;
  note: string | null;
  status: OrderStatus;
  amount_paid: number;
  trip: { name: string; status: TripStatus; closes_at: string; delivery_date: string | null };
  lines: { item_id: string; quantity: number; unit_price: number; name: string; unit: string }[];
};

/** Đọc một đơn theo token (kèm chuyến và món). Không thấy thì trả null. */
export async function getOrderByToken(token: string): Promise<OrderDetail | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, trip_id, code, token, customer_name, phone, room, note, status, amount_paid, " +
        "trips(name, status, closes_at, delivery_date), " +
        "order_items(item_id, quantity, unit_price, items(name, unit, sort_order))",
    )
    .eq("token", token)
    .maybeSingle();
  if (error) throw new Error("Không đọc được đơn: " + error.message);
  if (!data) return null;

  // Supabase trả dữ liệu join theo dạng lồng nhau; gom lại cho dễ dùng
  const row = data as unknown as {
    id: string;
    trip_id: string;
    code: string;
    token: string;
    customer_name: string;
    phone: string;
    room: string;
    note: string | null;
    status: OrderStatus;
    amount_paid: number;
    trips: OrderDetail["trip"];
    order_items: { item_id: string; quantity: number; unit_price: number; items: { name: string; unit: string; sort_order: number } }[];
  };
  return {
    id: row.id,
    trip_id: row.trip_id,
    code: row.code,
    token: row.token,
    customer_name: row.customer_name,
    phone: row.phone,
    room: row.room,
    note: row.note,
    status: row.status,
    amount_paid: row.amount_paid,
    trip: row.trips,
    lines: [...row.order_items]
      .sort((a, b) => a.items.sort_order - b.items.sort_order)
      .map((l) => ({ item_id: l.item_id, quantity: l.quantity, unit_price: l.unit_price, name: l.items.name, unit: l.items.unit })),
  };
}

/** Tổng tiền đơn = tổng (số lượng × giá tại thời điểm đặt) */
export function orderTotal(order: Pick<OrderDetail, "lines">): number {
  return order.lines.reduce((sum, l) => sum + l.quantity * l.unit_price, 0);
}

/**
 * Khách chỉ sửa/hủy được khi đủ cả ba điều kiện (mục 6 đặc tả):
 * chuyến còn mở và chưa quá hạn chốt; đơn còn ở "đã nhận"; đơn chưa có tiền cọc/tiền trả.
 * Hàm này dùng cả để ẩn nút ở giao diện lẫn để CHẶN ở Server Action.
 */
export function canCustomerModify(order: Pick<OrderDetail, "status" | "amount_paid" | "trip">): boolean {
  return isTripOrderable(order.trip) && order.status === "received" && order.amount_paid === 0;
}

/** Chuẩn hóa mã đơn khách gõ: "hue-142", "142", " HUE-0142 " -> "HUE-0142". Không đúng dạng thì trả null. */
export function normalizeOrderCode(raw: string): string | null {
  const m = raw.trim().toUpperCase().replace(/\s+/g, "").match(/^(?:HUE-?)?(\d{1,})$/);
  if (!m) return null;
  return "HUE-" + m[1].padStart(4, "0");
}

// ---------- Quy tắc: một SĐT chỉ có một đơn (đang hiệu lực) trong một chuyến ----------
// Đơn đã hủy không tính. Database cũng có chỉ mục duy nhất làm chốt chặn cuối (0004_one_order_per_phone.sql);
// kiểm tra trước ở đây để báo lỗi dễ hiểu, còn lỗi từ database (mã 23505) là trường hợp hai người đặt cùng lúc.

/** Mã lỗi "vi phạm ràng buộc duy nhất" của Postgres */
export const UNIQUE_VIOLATION = "23505";

/** Đơn đang hiệu lực (chưa hủy) của một SĐT trong chuyến, hoặc null. `excludeOrderId` để bỏ qua chính đơn đang sửa. */
export async function findActiveOrderByPhone(
  tripId: string,
  phone: string,
  excludeOrderId?: string,
): Promise<{ id: string; code: string } | null> {
  let query = createAdminClient()
    .from("orders")
    .select("id, code")
    .eq("trip_id", tripId)
    .eq("phone", phone)
    .neq("status", "cancelled")
    .limit(1);
  if (excludeOrderId) query = query.neq("id", excludeOrderId);
  const { data, error } = await query;
  if (error) throw new Error("Không kiểm tra được đơn trùng SĐT: " + error.message);
  return data && data.length > 0 ? (data[0] as { id: string; code: string }) : null;
}

/**
 * Lời nhắn cho KHÁCH khi SĐT đã có đơn trong chuyến. Cố ý KHÔNG nói mã đơn của đơn cũ:
 * nếu nói, ai biết SĐT của người khác cũng lấy được mã rồi tra cứu ra tên và số phòng của họ.
 */
export async function customerDuplicatePhoneMessage(): Promise<string> {
  let contact = "shop";
  try {
    const shop = await getShopSettings();
    contact = shop.contact_name || shop.shop_name;
  } catch {
    /* dùng chữ "shop" */
  }
  return (
    "Số điện thoại này đã có đơn trong chuyến này (mỗi số điện thoại chỉ đặt một đơn mỗi chuyến). " +
    "Để xem hoặc sửa đơn, quay lại trang đặt hàng và bấm “Đã đặt rồi? Xem hoặc sửa đơn” (cần số điện thoại và mã đơn). " +
    `Mất mã đơn thì vui lòng liên hệ ${contact}.`
  );
}
