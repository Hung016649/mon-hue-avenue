"use server";
// Thao tác của admin với đơn: thêm đơn thủ công, sửa đơn, hủy đơn, đổi trạng thái hàng loạt.
// MỌI Server Action của admin gọi requireAdmin() ở dòng đầu. Chuyến đã đóng thì khóa (phải mở lại chuyến trước).
// Admin KHÔNG bị hạn chốt: sửa được đơn sau hạn chốt (mục 6 đặc tả).

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getTripById } from "@/lib/admin-trips";
import { getTripOrder } from "@/lib/admin-orders";
import { requireAdmin } from "@/lib/auth";
import { findActiveOrderByPhone, UNIQUE_VIOLATION } from "@/lib/orders";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/order-labels";
import { parseOrderInput, type OrderFormErrors, type OrderInput } from "@/lib/order-input";
import { createAdminClient } from "@/lib/supabase/admin";

export type AdminOrderFormState = OrderFormErrors & { fieldErrors?: OrderFormErrors["fieldErrors"] & { amount_paid?: string } };

const CLOSED_MESSAGE = "Chuyến đã đóng, cần mở lại chuyến trước khi sửa đơn.";
const GENERIC_ERROR = "Có lỗi xảy ra, bạn thử lại nhé.";
const MAX_MONEY = 100_000_000;
// Hai người cùng lưu cùng lúc: kiểm tra trước đã qua nhưng chỉ mục duy nhất của database chặn lại
const DUPLICATE_PHONE_RACE = "Vừa có đơn khác dùng SĐT này trong chuyến này nên không lưu được. Hãy tải lại trang để xem.";

/** "100.000" hoặc "100000đ" -> 100000. Rỗng -> 0. Không hợp lệ -> null. */
function parsePaid(raw: string): number | null {
  const digits = raw.replace(/[.,\s]|đ/g, "");
  if (digits === "") return 0;
  if (!/^\d+$/.test(digits)) return null;
  const n = Number(digits);
  return n > MAX_MONEY ? null : n;
}

function listPath(tripId: string) {
  return `/quan-ly/chuyen/${tripId}/don`;
}

/** Giá hiện tại của các món trong giỏ; trả null nếu có món không thuộc chuyến này */
async function currentPrices(tripId: string, cart: OrderInput["cart"]): Promise<Map<string, number> | null> {
  const { data, error } = await createAdminClient()
    .from("items")
    .select("id, price")
    .eq("trip_id", tripId)
    .in("id", cart.map((c) => c.itemId));
  if (error || !data || data.length !== cart.length) return null;
  return new Map(data.map((i) => [i.id as string, i.price as number]));
}

export async function createManualOrder(tripId: string, _prev: AdminOrderFormState, formData: FormData): Promise<AdminOrderFormState> {
  await requireAdmin();
  const trip = await getTripById(tripId);
  if (!trip) return { error: "Không tìm thấy chuyến." };
  if (trip.status === "closed") return { error: CLOSED_MESSAGE };

  const parsed = parseOrderInput(formData, { requirePhone: true });
  if ("errors" in parsed) return parsed.errors;
  const { name, phone, room, note, cart } = parsed.input;

  const prices = await currentPrices(tripId, cart);
  if (!prices) return { error: "Có món không thuộc chuyến này, vui lòng tải lại trang." };

  // Mỗi SĐT chỉ có một đơn (chưa hủy) trong một chuyến: admin được biết mã đơn đang giữ SĐT này
  const existing = await findActiveOrderByPhone(tripId, phone as string);
  if (existing) return { fieldErrors: { phone: `SĐT này đã có đơn ${existing.code} trong chuyến này. Hãy mở đơn đó để sửa thay vì thêm đơn mới.` } };

  const supabase = createAdminClient();
  // Đơn thủ công (khách đặt qua Zalo/điện thoại): nguồn "manual", mã đơn và token do database tự sinh
  const { data: order, error } = await supabase
    .from("orders")
    .insert({ trip_id: tripId, customer_name: name, phone, room, note, source: "manual" })
    .select("id")
    .single();
  if (error?.code === UNIQUE_VIOLATION) return { fieldErrors: { phone: DUPLICATE_PHONE_RACE } };
  if (error || !order) return { error: GENERIC_ERROR };

  const { error: linesError } = await supabase.from("order_items").insert(
    cart.map((c) => ({ order_id: order.id, item_id: c.itemId, quantity: c.quantity, unit_price: prices.get(c.itemId)! })),
  );
  if (linesError) {
    await supabase.from("orders").delete().eq("id", order.id); // dọn đơn rỗng
    return { error: GENERIC_ERROR };
  }

  redirect(listPath(tripId));
}

export async function updateOrderAsAdmin(
  tripId: string,
  orderId: string,
  _prev: AdminOrderFormState,
  formData: FormData,
): Promise<AdminOrderFormState> {
  await requireAdmin();
  const trip = await getTripById(tripId);
  if (!trip) return { error: "Không tìm thấy chuyến." };
  if (trip.status === "closed") return { error: CLOSED_MESSAGE };
  const order = await getTripOrder(tripId, orderId);
  if (!order) return { error: "Không tìm thấy đơn." };

  const parsed = parseOrderInput(formData, { requirePhone: true });
  if ("errors" in parsed) return parsed.errors;
  const { name, phone, room, note, cart } = parsed.input;

  const status = String(formData.get("status") ?? "");
  if (!ORDER_STATUSES.includes(status as OrderStatus)) return { error: "Trạng thái đơn không hợp lệ." };
  const paid = parsePaid(String(formData.get("amount_paid") ?? ""));
  if (paid === null) return { fieldErrors: { amount_paid: "Số tiền đã trả chưa đúng (số đồng, ví dụ 100000)" } };

  const prices = await currentPrices(tripId, cart);
  if (!prices) return { error: "Có món không thuộc chuyến này, vui lòng tải lại trang." };

  // Đơn không hủy mà đổi sang SĐT đã có đơn khác (hoặc khôi phục đơn đã hủy khi SĐT đã có đơn khác) thì từ chối
  if (status !== "cancelled") {
    const other = await findActiveOrderByPhone(tripId, phone as string, orderId);
    if (other) {
      return { fieldErrors: { phone: `Chuyến này đã có đơn ${other.code} dùng SĐT này nên không lưu được. Hãy sửa hoặc hủy đơn ${other.code} trước.` } };
    }
  }

  // Hàm SQL làm trọn vẹn trong một giao dịch. Món cũ giữ giá lúc đặt, món mới lấy giá hiện tại.
  const { data, error } = await createAdminClient().rpc("update_order_by_admin", {
    p_order_id: orderId,
    p_name: name,
    p_phone: phone,
    p_room: room,
    p_note: note,
    p_status: status,
    p_amount_paid: paid,
    p_lines: cart.map((c) => ({ item_id: c.itemId, quantity: c.quantity, unit_price: prices.get(c.itemId)! })),
  });
  if (error?.code === UNIQUE_VIOLATION) return { fieldErrors: { phone: DUPLICATE_PHONE_RACE } };
  if (error) return { error: GENERIC_ERROR };
  if (data === "trip_closed") return { error: CLOSED_MESSAGE };
  if (data !== "ok") return { error: "Không tìm thấy đơn." };

  redirect(listPath(tripId));
}

export async function cancelOrderAsAdmin(tripId: string, orderId: string): Promise<{ error?: string }> {
  await requireAdmin();
  const trip = await getTripById(tripId);
  if (!trip) return { error: "Không tìm thấy chuyến." };
  if (trip.status === "closed") return { error: CLOSED_MESSAGE };

  const { data, error } = await createAdminClient()
    .from("orders")
    .update({ status: "cancelled" })
    .eq("id", orderId)
    .eq("trip_id", tripId)
    .select("id");
  if (error || !data || data.length === 0) return { error: GENERIC_ERROR };

  redirect(listPath(tripId));
}

/** Đổi trạng thái cho cả chuyến (ví dụ "tất cả → Đang về SG"). Đơn đã hủy không bị đổi. Trả về số đơn đã đổi. */
export async function bulkSetStatus(tripId: string, status: string): Promise<{ error?: string; count?: number }> {
  await requireAdmin();
  const trip = await getTripById(tripId);
  if (!trip) return { error: "Không tìm thấy chuyến." };
  if (trip.status === "closed") return { error: CLOSED_MESSAGE };
  // Không cho hủy hàng loạt (quá nguy hiểm); hủy làm từng đơn
  if (!ORDER_STATUSES.includes(status as OrderStatus) || status === "cancelled") return { error: "Trạng thái không hợp lệ." };

  const { data, error } = await createAdminClient()
    .from("orders")
    .update({ status })
    .eq("trip_id", tripId)
    .neq("status", "cancelled")
    .neq("status", status)
    .select("id");
  if (error) return { error: GENERIC_ERROR };

  revalidatePath(listPath(tripId));
  return { count: data?.length ?? 0 };
}
