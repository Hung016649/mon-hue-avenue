// Kiểu dữ liệu khớp với bảng trong supabase/migrations/0001_schema.sql
// (giống class Entity/Model của Java/PHP, nhưng chỉ để TypeScript kiểm tra tên trường).

export type TripStatus = "draft" | "open" | "closed";

export type Trip = {
  id: string;
  name: string;
  slug: string;
  depart_date: string | null;
  closes_at: string; // timestamptz dạng chuỗi ISO
  delivery_date: string | null;
  status: TripStatus;
  note: string | null;
};

export type Item = {
  id: string;
  trip_id: string;
  name: string;
  short_name: string | null;
  description: string | null;
  price: number;
  unit: string;
  image_url: string | null;
  cost_price: number;
  is_active: boolean;
  sort_order: number;
  purchased: boolean; // ô tick "đã mua" ở màn Cần mua (chỉ là checklist)
};

export type ShopSettings = {
  shop_name: string;
  contact_name: string | null;
  contact_phone: string | null;
  zalo_url: string | null;
  payment_qr_url: string | null;
  bank_name: string | null;
  bank_account_number: string | null;
  bank_account_name: string | null;
};
