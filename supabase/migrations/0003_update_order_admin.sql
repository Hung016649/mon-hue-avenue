-- ============================================================
-- Admin sửa đơn: một hàm làm TRỌN VẸN trong một giao dịch (như 0002 cho khách, nhưng admin được sửa nhiều hơn).
-- Khác bản của khách: không bị hạn chốt, không bị khóa theo trạng thái/tiền; chỉ bị khóa khi CHUYẾN ĐÃ ĐÓNG
-- (phải "Mở lại chuyến" trước, mục 6 đặc tả).
-- Chạy trong Supabase > SQL Editor, SAU 0001 và 0002.
-- ============================================================

create or replace function public.update_order_by_admin(
  p_order_id    uuid,
  p_name        text,
  p_phone       text,
  p_room        text,
  p_note        text,
  p_status      text,
  p_amount_paid integer,
  p_lines       jsonb   -- [{ "item_id": "...", "quantity": 2, "unit_price": 120000 }, ...]
)
returns text   -- 'ok' | 'not_found' | 'trip_closed'
language plpgsql
set search_path = ''
as $$
declare
  v_trip_status text;
begin
  -- Khóa dòng đơn đến hết giao dịch (nếu khách đang sửa cùng lúc thì chờ nhau)
  select t.status into v_trip_status
  from public.orders o
  join public.trips t on t.id = o.trip_id
  where o.id = p_order_id
  for update of o;

  if not found then
    return 'not_found';
  end if;
  if v_trip_status = 'closed' then
    return 'trip_closed';
  end if;

  -- Trạng thái sai hoặc số tiền âm sẽ bị ràng buộc (check) của bảng orders từ chối và hoàn lại cả giao dịch
  update public.orders
  set customer_name = p_name,
      phone         = p_phone,
      room          = p_room,
      note          = p_note,
      status        = p_status,
      amount_paid   = p_amount_paid
  where id = p_order_id;

  -- Xóa món đã bỏ khỏi đơn
  delete from public.order_items
  where order_id = p_order_id
    and item_id not in (select (l ->> 'item_id')::uuid from jsonb_array_elements(p_lines) l);

  -- Món mới lấy giá hiện tại do server gửi; món cũ chỉ đổi số lượng, GIỮ giá lúc đặt
  insert into public.order_items (order_id, item_id, quantity, unit_price)
  select p_order_id, (l ->> 'item_id')::uuid, (l ->> 'quantity')::integer, (l ->> 'unit_price')::integer
  from jsonb_array_elements(p_lines) l
  on conflict (order_id, item_id) do update set quantity = excluded.quantity;

  return 'ok';
end;
$$;

-- Chỉ server (service key) được gọi
revoke execute on function public.update_order_by_admin(uuid, text, text, text, text, text, integer, jsonb)
  from public, anon, authenticated;
grant execute on function public.update_order_by_admin(uuid, text, text, text, text, text, integer, jsonb) to service_role;
