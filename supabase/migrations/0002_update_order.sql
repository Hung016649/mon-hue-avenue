-- ============================================================
-- Khách sửa đơn: một hàm làm TRỌN VẸN trong một giao dịch (transaction).
-- Hàm của Postgres luôn chạy như một transaction: lỗi giữa chừng thì mọi thay đổi bị hoàn lại,
-- không để đơn dở dang (khác với việc gọi nhiều lệnh rời từ code).
-- Chạy trong Supabase > SQL Editor, SAU 0001_schema.sql.
-- ============================================================

create or replace function public.update_order_by_customer(
  p_order_id uuid,
  p_name     text,
  p_room     text,
  p_note     text,
  p_lines    jsonb   -- mảng [{ "item_id": "...", "quantity": 2, "unit_price": 120000 }, ...]
)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_status text;
  v_paid   integer;
begin
  -- Khóa dòng đơn đến hết giao dịch: nếu admin đang đổi trạng thái/ghi tiền cùng lúc thì chờ nhau, không giẫm chân
  select status, amount_paid into v_status, v_paid
  from public.orders where id = p_order_id for update;

  -- Khóa sửa kiểm tra lại ở đây: chỉ đơn "đã nhận" và chưa có tiền mới được sửa
  if not found or v_status <> 'received' or v_paid <> 0 then
    return false;
  end if;

  update public.orders
  set customer_name = p_name, room = p_room, note = p_note
  where id = p_order_id;

  -- Xóa món khách đã bỏ khỏi đơn
  delete from public.order_items
  where order_id = p_order_id
    and item_id not in (select (l ->> 'item_id')::uuid from jsonb_array_elements(p_lines) l);

  -- Thêm món mới (giá hiện tại do server gửi vào) và đổi số lượng món cũ.
  -- Món cũ: chỉ đổi quantity, KHÔNG đụng unit_price => giữ giá lúc đặt.
  insert into public.order_items (order_id, item_id, quantity, unit_price)
  select p_order_id, (l ->> 'item_id')::uuid, (l ->> 'quantity')::integer, (l ->> 'unit_price')::integer
  from jsonb_array_elements(p_lines) l
  on conflict (order_id, item_id) do update set quantity = excluded.quantity;

  return true;
end;
$$;

-- Chỉ server (service key) được gọi hàm này; trình duyệt thì không
revoke execute on function public.update_order_by_customer(uuid, text, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.update_order_by_customer(uuid, text, text, text, jsonb) to service_role;
