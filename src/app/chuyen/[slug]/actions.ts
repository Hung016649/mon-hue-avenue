"use server";
// Server Action = hàm chạy trên SERVER nhưng form ở trình duyệt gọi được trực tiếp.
// Giống form PHP gửi POST tới một file xử lý: trình duyệt chỉ gửi dữ liệu thô,
// còn mọi kiểm tra (hạn chốt, giá, dữ liệu hợp lệ) làm lại ở đây, không tin trình duyệt.

import { redirect } from "next/navigation";
import { parseOrderInput, type OrderFormErrors } from "@/lib/order-input";
import { customerDuplicatePhoneMessage, findActiveOrderByPhone, UNIQUE_VIOLATION } from "@/lib/orders";
import { createAdminClient } from "@/lib/supabase/admin";
import { getTripBySlug, isTripOrderable } from "@/lib/trips";

export type PlaceOrderState = OrderFormErrors;

export async function placeOrder(_prev: PlaceOrderState, formData: FormData): Promise<PlaceOrderState> {
  const slug = String(formData.get("slug") ?? "");

  // 1) Kiểm tra form + giỏ hàng
  const parsed = parseOrderInput(formData, { requirePhone: true });
  if ("errors" in parsed) return parsed.errors;
  const { name, phone, room, note, cart } = parsed.input;

  // 2) Kiểm tra chuyến ở server: còn mở và chưa quá hạn chốt
  const trip = await getTripBySlug(slug);
  if (!trip || !isTripOrderable(trip)) {
    return { error: "Rất tiếc, chuyến này đã hết hạn chốt đơn hoặc đã đóng." };
  }

  // 3) Lấy món đang bán của CHUYẾN NÀY từ database (kèm giá hiện tại)
  const supabase = createAdminClient();
  const { data: items, error: itemsError } = await supabase
    .from("items")
    .select("id, price")
    .eq("trip_id", trip.id)
    .eq("is_active", true)
    .in("id", cart.map((c) => c.itemId));
  if (itemsError) return { error: "Có lỗi khi đặt hàng, bạn thử lại giúp mình nhé." };
  if (!items || items.length !== cart.length) {
    return { error: "Có món không còn bán, vui lòng tải lại trang và chọn lại." };
  }
  const priceById = new Map(items.map((i) => [i.id as string, i.price as number]));

  // 4) Mỗi SĐT chỉ có một đơn (chưa hủy) trong một chuyến
  if (await findActiveOrderByPhone(trip.id, phone as string)) {
    return { fieldErrors: { phone: await customerDuplicatePhoneMessage() } };
  }

  // 5) Tạo đơn (mã đơn và token do database tự sinh)
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({ trip_id: trip.id, customer_name: name, phone, room, note, source: "web" })
    .select("id, token")
    .single();
  // Lỗi 23505 = hai người đặt cùng lúc cùng SĐT, chỉ mục duy nhất của database đã chặn đơn thứ hai
  if (orderError?.code === UNIQUE_VIOLATION) return { fieldErrors: { phone: await customerDuplicatePhoneMessage() } };
  if (orderError || !order) return { error: "Có lỗi khi đặt hàng, bạn thử lại giúp mình nhé." };

  const { error: linesError } = await supabase.from("order_items").insert(
    cart.map((c) => ({
      order_id: order.id,
      item_id: c.itemId,
      quantity: c.quantity,
      unit_price: priceById.get(c.itemId)!, // giá tại thời điểm đặt
    })),
  );
  if (linesError) {
    // Chưa có transaction nên tự dọn: xóa đơn rỗng để không để lại đơn dở dang
    await supabase.from("orders").delete().eq("id", order.id);
    return { error: "Có lỗi khi đặt hàng, bạn thử lại giúp mình nhé." };
  }

  // redirect() phải gọi ngoài try/catch (nó hoạt động bằng cách ném một ngoại lệ đặc biệt)
  redirect(`/dat-xong/${order.token}`);
}
