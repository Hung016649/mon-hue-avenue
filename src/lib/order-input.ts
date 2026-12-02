// Kiểm tra dữ liệu form đơn hàng, dùng chung cho ĐẶT đơn và SỬA đơn (cả hai đều chạy ở server).
import { normalizePhone } from "@/lib/phone";

export const MAX_QUANTITY_PER_ITEM = 99; // chặn số lượng vô lý do gõ nhầm, không phải giới hạn tồn kho

export type OrderFormErrors = {
  error?: string; // lỗi chung (giỏ trống, dữ liệu hỏng...)
  fieldErrors?: { name?: string; phone?: string; room?: string };
};

export type OrderInput = {
  name: string;
  phone: string | null; // chỉ có khi requirePhone = true (đặt đơn); sửa đơn không đổi SĐT
  room: string;
  note: string | null;
  cart: { itemId: string; quantity: number }[];
};

/** Đọc và kiểm tra form. Trả về lỗi để hiện cho khách, hoặc dữ liệu đã sạch. */
export function parseOrderInput(
  formData: FormData,
  options: { requirePhone: boolean },
): { errors: OrderFormErrors } | { input: OrderInput } {
  const name = String(formData.get("name") ?? "").trim();
  const room = String(formData.get("room") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();

  const fieldErrors: NonNullable<OrderFormErrors["fieldErrors"]> = {};
  if (!name) fieldErrors.name = "Vui lòng nhập tên của bạn";
  else if (name.length > 100) fieldErrors.name = "Tên quá dài";
  let phone: string | null = null;
  if (options.requirePhone) {
    phone = normalizePhone(String(formData.get("phone") ?? ""));
    if (!phone) fieldErrors.phone = "Số điện thoại chưa đúng (ví dụ 0912 345 678)";
  }
  if (!room) fieldErrors.room = "Vui lòng nhập số phòng";
  else if (room.length > 20) fieldErrors.room = "Số phòng quá dài";
  if (Object.keys(fieldErrors).length > 0) return { errors: { fieldErrors } };
  if (note.length > 500) return { errors: { error: "Ghi chú quá dài (tối đa 500 ký tự)" } };

  // Giỏ hàng trình duyệt gửi lên: chỉ lấy id món và số lượng, GIÁ luôn lấy lại ở server
  let cart: OrderInput["cart"] = [];
  try {
    const parsed = JSON.parse(String(formData.get("cart") ?? "[]"));
    if (Array.isArray(parsed)) {
      cart = parsed.map((c) => ({ itemId: String(c.itemId), quantity: Number(c.quantity) }));
    }
  } catch {
    return { errors: { error: "Giỏ hàng không hợp lệ, vui lòng tải lại trang." } };
  }
  if (cart.length === 0) return { errors: { error: "Giỏ hàng đang trống, bạn chọn món trước nhé." } };
  if (cart.some((c) => !Number.isInteger(c.quantity) || c.quantity < 1 || c.quantity > MAX_QUANTITY_PER_ITEM)) {
    return { errors: { error: `Số lượng mỗi món phải từ 1 đến ${MAX_QUANTITY_PER_ITEM}.` } };
  }
  if (new Set(cart.map((c) => c.itemId)).size !== cart.length) {
    return { errors: { error: "Giỏ hàng không hợp lệ, vui lòng tải lại trang." } };
  }

  return { input: { name, phone, room, note: note || null, cart } };
}
