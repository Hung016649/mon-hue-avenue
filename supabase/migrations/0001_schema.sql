-- ============================================================
-- Món Huế Avenue: tạo bảng, ràng buộc, mã đơn, RLS (theo mục 7 và 8 đặc tả)
-- Chạy trong Supabase > SQL Editor. Chạy MỘT LẦN trên project trống.
-- Quy ước: tên bảng/cột tiếng Anh, comment tiếng Việt. Tiền là số nguyên đồng (VND).
-- ============================================================

-- ---------- Hàm dùng chung ----------

-- Tự cập nhật cột updated_at mỗi khi sửa dòng (giống trigger BEFORE UPDATE trong MySQL)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- trips: chuyến hàng ----------
create table public.trips (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  slug          text not null unique,              -- dùng cho link /chuyen/<slug>, app tự sinh đuôi ngẫu nhiên
  depart_date   date,                              -- ngày đi Huế
  closes_at     timestamptz not null,              -- hạn chốt đơn (lưu UTC, hiển thị giờ Asia/Ho_Chi_Minh)
  delivery_date date,                              -- ngày giao ở Sài Gòn
  status        text not null default 'draft'
                check (status in ('draft', 'open', 'closed')),  -- "đã chốt" KHÔNG lưu, suy ra từ closes_at
  note          text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger trips_set_updated_at before update on public.trips
  for each row execute function public.set_updated_at();

-- ---------- items: món của chuyến ----------
create table public.items (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references public.trips (id) on delete cascade,
  name        text not null,
  short_name  text,                                -- tên ngắn cho chỗ hẹp (màn Giao), không có thì dùng name
  description text,
  price       integer not null check (price >= 0),        -- giá bán (đồng)
  unit        text not null,                              -- cây, hộp, túi 20 cái...
  image_url   text,
  cost_price  integer not null default 0 check (cost_price >= 0),  -- giá vốn dự kiến (đồng)
  is_active   boolean not null default true,              -- bật/tắt bán
  sort_order  integer not null default 0,
  purchased   boolean not null default false,             -- ô tick "đã mua" ở màn Cần mua (chỉ là checklist)
  created_at  timestamptz not null default now()
);
create index items_trip_id_idx on public.items (trip_id);

-- ---------- Mã đơn: HUE-0142 ----------
-- Sequence = bộ đếm của database, an toàn khi nhiều người đặt cùng lúc
-- (giống AUTO_INCREMENT). Không đảm bảo liền mạch tuyệt đối nếu có giao dịch bị hủy, nhưng không bao giờ trùng.
create sequence public.order_code_seq start 1;

-- 4 chữ số, tự dài ra khi quá 9999 (lpad sẽ CẮT chuỗi dài hơn 4 nên phải rẽ nhánh)
create or replace function public.next_order_code()
returns text
language sql
set search_path = ''
as $$
  select 'HUE-' || case
    when n < 10000 then lpad(n::text, 4, '0')
    else n::text
  end
  from (select nextval('public.order_code_seq') as n) s;
$$;

-- ---------- orders: đơn hàng ----------
create table public.orders (
  id            uuid primary key default gen_random_uuid(),
  trip_id       uuid not null references public.trips (id) on delete restrict,
  -- token bí mật cho link /don/<token>: 20 ký tự hex ngẫu nhiên, không đoán được (>= 12 theo đặc tả)
  token         text not null unique
                default left(replace(gen_random_uuid()::text, '-', ''), 20)
                check (length(token) >= 12),
  code          text not null unique default public.next_order_code(),   -- mã ngắn cho khách nhớ, KHÁC token
  customer_name text not null,
  phone         text not null,                     -- app chuẩn hóa còn chữ số trước khi lưu (khóa tra cứu cùng code)
  room          text not null,                     -- số phòng, text
  note          text,
  status        text not null default 'received'
                check (status in ('received', 'purchased', 'in_transit', 'ready', 'delivered', 'cancelled')),
  amount_paid   integer not null default 0 check (amount_paid >= 0),     -- trạng thái thanh toán SUY RA từ số này và tổng tiền
  source        text not null default 'web' check (source in ('web', 'manual')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index orders_trip_id_idx on public.orders (trip_id);
create index orders_phone_idx on public.orders (phone);   -- tra cứu bằng SĐT + mã đơn
create trigger orders_set_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

-- ---------- order_items: món trong đơn ----------
create table public.order_items (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders (id) on delete cascade,
  item_id    uuid not null references public.items (id) on delete restrict,
  quantity   integer not null check (quantity > 0),
  unit_price integer not null check (unit_price >= 0),     -- giá tại thời điểm đặt, đổi giá món sau không làm sai đơn cũ
  unique (order_id, item_id)
);
create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_item_id_idx on public.order_items (item_id);

-- ---------- expenses: chi phí của chuyến ----------
create table public.expenses (
  id         uuid primary key default gen_random_uuid(),
  trip_id    uuid not null references public.trips (id) on delete cascade,
  category   text not null
             check (category in ('purchase', 'shipping', 'ice', 'styrofoam', 'fuel', 'other')),
             -- mua hàng, vận chuyển, đá lạnh, thùng xốp, xăng, khác
  amount     integer not null check (amount >= 0),
  note       text,
  created_at timestamptz not null default now()
);
create index expenses_trip_id_idx on public.expenses (trip_id);

-- ---------- admins: ai được làm admin ----------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- ---------- shop_settings: cấu hình shop (luôn đúng 1 dòng) ----------
create table public.shop_settings (
  id                  smallint primary key default 1 check (id = 1),   -- ép chỉ có 1 dòng
  shop_name           text not null default 'Món Huế Avenue',
  contact_name        text,
  contact_phone       text,
  zalo_url            text,
  payment_qr_url      text,        -- ảnh QR tĩnh upload vào Storage
  bank_name           text,
  bank_account_number text,
  bank_account_name   text
);
insert into public.shop_settings (id) values (1);

-- ============================================================
-- BẢO MẬT: RLS (Row Level Security)
-- RLS giống "tường lửa ở mức từng dòng" của database. Khi BẬT RLS mà KHÔNG viết policy nào,
-- các key chạy ở trình duyệt (anon/authenticated) bị chặn hoàn toàn: không đọc, không ghi được dòng nào.
-- Service key (chỉ dùng ở server) bỏ qua RLS nên app của ta vẫn làm việc bình thường.
-- Vì vậy mọi thao tác (của khách lẫn admin) đều đi qua server, kiểm tra token/quyền ở đó.
-- ============================================================
alter table public.trips         enable row level security;
alter table public.items         enable row level security;
alter table public.orders        enable row level security;
alter table public.order_items   enable row level security;
alter table public.expenses      enable row level security;
alter table public.admins        enable row level security;
alter table public.shop_settings enable row level security;

-- Lớp bảo vệ thứ hai: rút luôn quyền ở mức bảng, phòng khi sau này lỡ thêm policy sai
revoke all on public.trips, public.items, public.orders, public.order_items,
              public.expenses, public.admins, public.shop_settings
  from anon, authenticated;
revoke all on sequence public.order_code_seq from anon, authenticated;
revoke execute on function public.next_order_code() from public, anon, authenticated;

-- ---------- Storage: nơi chứa ảnh món và ảnh QR ----------
-- Bucket công khai (ai có link đều xem được ảnh); việc UPLOAD chỉ làm ở server bằng service key.
insert into storage.buckets (id, name, public)
values ('shop-images', 'shop-images', true)
on conflict (id) do nothing;

-- Đảm bảo service key vẫn gọi được hàm sinh mã đơn (cột code gọi nó khi thêm đơn)
grant execute on function public.next_order_code() to service_role;
grant usage on sequence public.order_code_seq to service_role;
