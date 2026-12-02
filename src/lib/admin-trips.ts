import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Expense } from "@/lib/expense-labels";
import type { Item, Trip } from "@/lib/types";

export type TripSummary = {
  orderCount: number; // chỉ đơn không hủy
  revenue: number; // tổng (số lượng × giá lúc đặt) của đơn không hủy
  expenses: number; // tổng chi phí của chuyến
  profit: number; // lãi = doanh thu − chi phí
};

const EMPTY: TripSummary = { orderCount: 0, revenue: 0, expenses: 0, profit: 0 };

/** Số đơn, doanh thu, chi phí, lãi cho nhiều chuyến cùng lúc. Đơn đã hủy không tính (mục 6 đặc tả). */
export async function getTripSummaries(tripIds: string[]): Promise<Map<string, TripSummary>> {
  const result = new Map<string, TripSummary>();
  if (tripIds.length === 0) return result;
  const supabase = createAdminClient();

  const { data: orders, error: ordersError } = await supabase
    .from("orders")
    .select("trip_id, order_items(quantity, unit_price)")
    .in("trip_id", tripIds)
    .neq("status", "cancelled");
  if (ordersError) throw new Error("Không đọc được đơn: " + ordersError.message);

  const { data: expenses, error: expensesError } = await supabase
    .from("expenses")
    .select("trip_id, amount")
    .in("trip_id", tripIds);
  if (expensesError) throw new Error("Không đọc được chi phí: " + expensesError.message);

  for (const id of tripIds) result.set(id, { ...EMPTY });
  for (const o of (orders ?? []) as unknown as { trip_id: string; order_items: { quantity: number; unit_price: number }[] }[]) {
    const s = result.get(o.trip_id)!;
    s.orderCount += 1;
    s.revenue += o.order_items.reduce((sum, l) => sum + l.quantity * l.unit_price, 0);
  }
  for (const e of expenses ?? []) result.get(e.trip_id as string)!.expenses += e.amount as number;
  for (const s of result.values()) s.profit = s.revenue - s.expenses;
  return result;
}

/** Chuyến đang mở hoặc nháp (mới tạo đứng trước) */
export async function getActiveAndDraftTrips(): Promise<Trip[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .in("status", ["open", "draft"])
    .order("created_at", { ascending: false });
  if (error) throw new Error("Không đọc được chuyến: " + error.message);
  return data as Trip[];
}

/** Chuyến đã đóng, gần nhất trước. Không truyền limit thì lấy tất cả (trang lịch sử). */
export async function getClosedTrips(limit?: number): Promise<Trip[]> {
  const supabase = createAdminClient();
  let query = supabase.from("trips").select("*").eq("status", "closed").order("closes_at", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw new Error("Không đọc được chuyến: " + error.message);
  return data as Trip[];
}

export async function getTripById(id: string): Promise<Trip | null> {
  // id không phải UUID thì Postgres báo lỗi; coi như không tìm thấy
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("trips").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error("Không đọc được chuyến: " + error.message);
  return data as Trip | null;
}

/** Tất cả món của chuyến (cả món đang ẩn), theo thứ tự hiển thị. Dùng cho màn Menu của admin. */
export async function getTripItems(tripId: string): Promise<Item[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("trip_id", tripId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error("Không đọc được menu: " + error.message);
  return data as Item[];
}

/** Một món, kèm điều kiện thuộc đúng chuyến (tránh sửa nhầm món của chuyến khác qua đường dẫn) */
export async function getTripItem(tripId: string, itemId: string): Promise<Item | null> {
  if (!/^[0-9a-f-]{36}$/i.test(itemId)) return null;
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("items").select("*").eq("id", itemId).eq("trip_id", tripId).maybeSingle();
  if (error) throw new Error("Không đọc được món: " + error.message);
  return data as Item | null;
}

/** Chi phí của chuyến, khoản nhập trước đứng trước */
export async function getTripExpenses(tripId: string): Promise<Expense[]> {
  const { data, error } = await createAdminClient()
    .from("expenses")
    .select("*")
    .eq("trip_id", tripId)
    .order("created_at", { ascending: true });
  if (error) throw new Error("Không đọc được chi phí: " + error.message);
  return data as Expense[];
}

/** Một khoản chi phí, kèm điều kiện thuộc đúng chuyến */
export async function getTripExpense(tripId: string, expenseId: string): Promise<Expense | null> {
  if (!/^[0-9a-f-]{36}$/i.test(expenseId)) return null;
  const { data, error } = await createAdminClient()
    .from("expenses")
    .select("*")
    .eq("id", expenseId)
    .eq("trip_id", tripId)
    .maybeSingle();
  if (error) throw new Error("Không đọc được chi phí: " + error.message);
  return data as Expense | null;
}

/** Số đơn (kể cả đơn hủy), món và khoản chi phí của chuyến: để cảnh báo trước khi xóa chuyến */
export async function getTripCounts(tripId: string): Promise<{ orders: number; items: number; expenses: number }> {
  const supabase = createAdminClient();
  const count = async (table: "orders" | "items" | "expenses") => {
    const { count: n, error } = await supabase.from(table).select("id", { count: "exact", head: true }).eq("trip_id", tripId);
    if (error) throw new Error("Không đếm được dữ liệu của chuyến: " + error.message);
    return n ?? 0;
  };
  const [orders, items, expenses] = await Promise.all([count("orders"), count("items"), count("expenses")]);
  return { orders, items, expenses };
}
