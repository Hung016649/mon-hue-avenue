-- ============================================================
-- Dữ liệu MẪU (giả) lấy từ bản thiết kế PDF, chỉ để test ở project DEV.
-- Chạy SAU 0001_schema.sql. Chạy lại lần 2 sẽ tự bỏ qua (không nhân đôi dữ liệu).
-- KHÔNG chạy trên project prod.
-- ============================================================
do $$
declare
  dec_trip uuid;
begin
  if exists (select 1 from public.trips where slug = 'hue-thang-12-k3x9') then
    raise notice 'Dữ liệu mẫu đã có, bỏ qua.';
    return;
  end if;

  -- Cấu hình shop (thông tin GIẢ; QR để trống, upload sau ở màn cấu hình)
  update public.shop_settings set
    contact_name        = 'Chủ shop (mẫu)',
    contact_phone       = '0900000000',
    zalo_url            = 'https://zalo.me/0900000000',
    bank_name           = 'Ngân hàng mẫu',
    bank_account_number = '0123456789',
    bank_account_name   = 'NGUYEN VAN MAU'
  where id = 1;

  -- Chuyến tháng 12 (đang mở): chốt 20:00 ngày 10/12 giờ Việt Nam
  insert into public.trips (name, slug, depart_date, closes_at, delivery_date, status)
  values ('Chuyến Huế tháng 12', 'hue-thang-12-k3x9', '2026-12-11',
          '2026-12-10 20:00:00+07', '2026-12-14', 'open')
  returning id into dec_trip;

  -- Hai chuyến cũ đã đóng (để thử danh sách chuyến / lịch sử)
  insert into public.trips (name, slug, depart_date, closes_at, delivery_date, status) values
    ('Chuyến Huế tháng 11', 'hue-thang-11-p7q2', '2026-11-12', '2026-11-10 20:00:00+07', '2026-11-15', 'closed'),
    ('Chuyến Huế tháng 10', 'hue-thang-10-m4w8', '2026-10-09', '2026-10-07 20:00:00+07', '2026-10-12', 'closed');

  -- Menu chuyến tháng 12
  insert into public.items (trip_id, name, short_name, description, price, unit, cost_price, sort_order) values
    (dec_trip, 'Nem chả Huế', 'Nem chả', 'Nem lụi, chả ram, gói theo cây',  120000, 'cây',         80000, 1),
    (dec_trip, 'Bánh lọc',    'Bánh lọc', 'Nhân tôm thịt, gói lá chuối',       90000, 'túi 20 cái', 55000, 2),
    (dec_trip, 'Tré Huế',     'Tré',      'Ăn kèm bánh tráng, rau thơm',       75000, 'hộp',        45000, 3),
    (dec_trip, 'Mè xửng',     null,       'Kẹo mè dẻo, hộp 10 miếng',          55000, 'hộp',        32000, 4);

  -- 6 đơn mẫu (mã HUE-0142 ... HUE-0147), SĐT lưu dạng chỉ có chữ số
  insert into public.orders (trip_id, code, customer_name, phone, room, note, amount_paid, source) values
    (dec_trip, 'HUE-0142', 'Nguyễn Thị Hoa',  '0912345123', 'A1205', 'Nem chả ít cay, giao buổi tối', 0,      'web'),
    (dec_trip, 'HUE-0143', 'Trần Thu Hà',     '0903221457', 'B0807', null,                            100000, 'web'),
    (dec_trip, 'HUE-0144', 'Lê Minh Anh',     '0987654019', 'C1502', null,                            235000, 'web'),
    (dec_trip, 'HUE-0145', 'Phạm Ngọc Lan',   '0938112266', 'A0903', null,                            0,      'web'),
    (dec_trip, 'HUE-0146', 'Võ Thanh Mai',    '0976410358', 'B1210', null,                            185000, 'manual'),
    (dec_trip, 'HUE-0147', 'Đặng Bích Ngọc',  '0918773042', 'C0306', null,                            0,      'web');

  -- Món trong đơn; giá lấy từ giá hiện tại của món (giá tại thời điểm đặt)
  insert into public.order_items (order_id, item_id, quantity, unit_price)
  select o.id, i.id, v.qty, i.price
  from (values
    ('HUE-0142', 'Nem chả Huế', 2), ('HUE-0142', 'Bánh lọc', 1),
    ('HUE-0143', 'Nem chả Huế', 1), ('HUE-0143', 'Tré Huế', 2),
    ('HUE-0144', 'Bánh lọc', 2),     ('HUE-0144', 'Mè xửng', 1),
    ('HUE-0145', 'Nem chả Huế', 3), ('HUE-0145', 'Bánh lọc', 1), ('HUE-0145', 'Tré Huế', 1), ('HUE-0145', 'Mè xửng', 2),
    ('HUE-0146', 'Tré Huế', 1),     ('HUE-0146', 'Mè xửng', 2),
    ('HUE-0147', 'Nem chả Huế', 2)
  ) as v(order_code, item_name, qty)
  join public.orders o on o.code = v.order_code
  join public.items  i on i.trip_id = dec_trip and i.name = v.item_name;

  -- Chi phí chuyến tháng 12 (tổng 1.450.000đ)
  insert into public.expenses (trip_id, category, amount) values
    (dec_trip, 'purchase',  1200000),
    (dec_trip, 'shipping',   150000),
    (dec_trip, 'ice',         40000),
    (dec_trip, 'styrofoam',   60000);

  -- Seed đã tự đặt mã HUE-0142..0147 nên đẩy bộ đếm lên 147: đơn mới tiếp theo sẽ là HUE-0148
  perform setval('public.order_code_seq', 147);
end;
$$;
