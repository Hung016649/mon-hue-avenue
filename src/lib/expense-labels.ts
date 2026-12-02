// Loại chi phí (khớp ràng buộc check của bảng expenses). Không đụng database nên dùng được ở cả trình duyệt.

export const EXPENSE_CATEGORIES = ["purchase", "shipping", "ice", "styrofoam", "fuel", "other"] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const EXPENSE_CATEGORY_TEXT: Record<ExpenseCategory, string> = {
  purchase: "Mua hàng",
  shipping: "Vận chuyển",
  ice: "Đá lạnh",
  styrofoam: "Thùng xốp",
  fuel: "Xăng",
  other: "Khác",
};

export type Expense = {
  id: string;
  trip_id: string;
  category: ExpenseCategory;
  amount: number;
  note: string | null;
  created_at: string;
};
