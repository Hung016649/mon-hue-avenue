-- ============================================================
-- Quy tắc: MỘT SĐT chỉ có MỘT đơn (đang hiệu lực) trong MỘT chuyến.
-- Đơn đã hủy KHÔNG tính: khách hủy rồi vẫn đặt lại được.
-- Đây là chốt chặn cuối ở database (chặn cả khi hai người bấm đặt cùng lúc); code ở server cũng kiểm tra trước
-- để báo lỗi dễ hiểu cho khách.
-- Chạy trong Supabase > SQL Editor, SAU 0001 đến 0003.
--
-- LƯU Ý: nếu database đã có đơn trùng SĐT trong cùng chuyến thì chỉ mục không tạo được. Đoạn kiểm tra bên dưới
-- sẽ báo rõ đơn nào trùng; hãy hủy hoặc xóa bớt (ở màn quản lý hoặc Table Editor) rồi chạy lại.
-- ============================================================

do $$
declare
  dup text;
begin
  select string_agg(format('chuyến "%s", SĐT %s: %s', t.name, d.phone, d.codes), E'\n')
  into dup
  from (
    select o.trip_id, o.phone, string_agg(o.code, ', ' order by o.code) as codes
    from public.orders o
    where o.status <> 'cancelled'
    group by o.trip_id, o.phone
    having count(*) > 1
  ) d
  join public.trips t on t.id = d.trip_id;

  if dup is not null then
    raise exception E'Có SĐT đang có nhiều đơn trong cùng một chuyến. Hãy hủy hoặc xóa bớt, chỉ để lại một đơn, rồi chạy lại file này:\n%', dup;
  end if;
end;
$$;

-- Chỉ mục duy nhất "một phần": chỉ áp dụng cho đơn chưa hủy
create unique index if not exists orders_one_active_per_phone_per_trip
  on public.orders (trip_id, phone)
  where status <> 'cancelled';
