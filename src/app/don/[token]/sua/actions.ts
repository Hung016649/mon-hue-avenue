"use server";
// Khách sửa đơn: tên, số phòng, ghi chú, món và số lượng. KHÔNG đổi SĐT (vì là khóa tra cứu).
// Khóa sửa kiểm tra ở server cho mọi yêu cầu, và kiểm tra lần nữa trong hàm SQL (có khóa dòng).

import { redirect } from "next/navigation";
import { parseOrderInput, type OrderFormErrors } from "@/lib/order-input";
import { canCustomerModify, getOrderByToken } from "@/lib/orders";
import { createAdminClient } from "@/lib/supabase/admin";

export type UpdateOrderState = OrderFormErrors;

const LOCKED_MESSAGE = "Đơn đã chốt nên không sửa được nữa. Bạn vui lòng liên hệ shop nhé.";

export async function updateOrder(token: string, _prev: UpdateOrderState, formData: FormData): Promise<UpdateOrderState> {
  const parsed = parseOrderInput(formData, { requirePhone: false });
  if ("errors" in parsed) return parsed.errors;
  const { name, room, note, cart } = parsed.input;

  const order = await getOrderByToken(token);
  if (!order) return { error: "Không tìm thấy đơn." };
  if (!canCustomerModify(order)) return { error: LOCKED_MESSAGE };

  // Món được phép có trong đơn: món đang bán của chuyến, hoặc món đã có sẵn trong đơn (kể cả khi đã tắt bán)
  const supabase = createAdminClient();
  const { data: items, error: itemsError } = await supabase
    .from("items")
    .select("id, price, is_active")
    .eq("trip_id", order.trip_id)
    .in("id", cart.map((c) => c.itemId));
  if (itemsError) return { error: "Có lỗi khi lưu đơn, bạn thử lại giúp mình nhé." };

  const existingIds = new Set(order.lines.map((l) => l.item_id));
  const itemById = new Map((items ?? []).map((i) => [i.id as string, i]));
  for (const c of cart) {
    const item = itemById.get(c.itemId);
    if (!item || (!item.is_active && !existingIds.has(c.itemId))) {
      return { error: "Có món không còn bán, vui lòng tải lại trang và chọn lại." };
    }
  }

  // unit_price chỉ có tác dụng với món MỚI (giá hiện tại). Món cũ giữ giá lúc đặt: hàm SQL không đụng tới.
  const lines = cart.map((c) => ({
    item_id: c.itemId,
    quantity: c.quantity,
    unit_price: itemById.get(c.itemId)!.price as number,
  }));

  const { data: ok, error } = await supabase.rpc("update_order_by_customer", {
    p_order_id: order.id,
    p_name: name,
    p_room: room,
    p_note: note,
    p_lines: lines,
  });
  if (error) return { error: "Có lỗi khi lưu đơn, bạn thử lại giúp mình nhé." };
  if (!ok) return { error: LOCKED_MESSAGE }; // giữa chừng shop vừa cập nhật đơn

  redirect(`/don/${token}`);
}
