import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { OrderStatus } from "@/lib/order-labels";

export type AdminOrder = {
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
  source: "web" | "manual";
  created_at: string;
  lines: { item_id: string; quantity: number; unit_price: number; name: string; short_name: string | null; unit: string }[];
  total: number; // tổng tiền (số lượng × giá lúc đặt)
};

type Row = Omit<AdminOrder, "lines" | "total"> & {
  order_items: {
    item_id: string;
    quantity: number;
    unit_price: number;
    items: { name: string; short_name: string | null; unit: string; sort_order: number };
  }[];
};

const SELECT =
  "id, trip_id, code, token, customer_name, phone, room, note, status, amount_paid, source, created_at, " +
  "order_items(item_id, quantity, unit_price, items(name, short_name, unit, sort_order))";

function toAdminOrder(row: Row): AdminOrder {
  const lines = [...row.order_items]
    .sort((a, b) => a.items.sort_order - b.items.sort_order)
    .map((l) => ({
      item_id: l.item_id,
      quantity: l.quantity,
      unit_price: l.unit_price,
      name: l.items.name,
      short_name: l.items.short_name,
      unit: l.items.unit,
    }));
  const { order_items: _ignored, ...rest } = row;
  void _ignored;
  return { ...rest, lines, total: lines.reduce((sum, l) => sum + l.quantity * l.unit_price, 0) };
}

/** Tất cả đơn của chuyến (kể cả đơn đã hủy), đơn mới nhất trước */
export async function getTripOrders(tripId: string): Promise<AdminOrder[]> {
  const { data, error } = await createAdminClient()
    .from("orders")
    .select(SELECT)
    .eq("trip_id", tripId)
    .order("created_at", { ascending: false });
  if (error) throw new Error("Không đọc được đơn: " + error.message);
  return (data as unknown as Row[]).map(toAdminOrder);
}

/** Một đơn, kèm điều kiện thuộc đúng chuyến */
export async function getTripOrder(tripId: string, orderId: string): Promise<AdminOrder | null> {
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return null;
  const { data, error } = await createAdminClient()
    .from("orders")
    .select(SELECT)
    .eq("id", orderId)
    .eq("trip_id", tripId)
    .maybeSingle();
  if (error) throw new Error("Không đọc được đơn: " + error.message);
  return data ? toAdminOrder(data as unknown as Row) : null;
}
