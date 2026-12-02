// Nhãn và quy tắc thuần (không đụng database), dùng được cả ở server lẫn trình duyệt.

export type OrderStatus = "received" | "purchased" | "in_transit" | "ready" | "delivered" | "cancelled";

/** Thứ tự các trạng thái trên màn admin */
export const ORDER_STATUSES: OrderStatus[] = ["received", "purchased", "in_transit", "ready", "delivered", "cancelled"];

export const ORDER_STATUS_TEXT: Record<OrderStatus, string> = {
  received: "Đã nhận",
  purchased: "Đã mua",
  in_transit: "Đang về SG",
  ready: "Sẵn sàng giao",
  delivered: "Đã giao",
  cancelled: "Đã hủy",
};

export type PaymentStatus = "unpaid" | "deposit" | "paid";

/** Trạng thái thanh toán KHÔNG lưu, suy ra từ số tiền đã trả và tổng tiền (mục 6 đặc tả) */
export function paymentStatus(amountPaid: number, total: number): PaymentStatus {
  if (amountPaid <= 0) return "unpaid";
  if (amountPaid < total) return "deposit";
  return "paid";
}
