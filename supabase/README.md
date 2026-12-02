# Database (Supabase)

SQL không tự chạy khi khởi động app như migration của Laravel/Flyway. Ở giai đoạn này ta dán thủ công vào **SQL Editor** của Supabase (giống mở phpMyAdmin rồi chạy file `.sql`).

## Chạy (project DEV, chỉ một lần)

1. Supabase > **SQL Editor** > New query.
2. Dán toàn bộ `migrations/0001_schema.sql` > Run. Kỳ vọng: "Success. No rows returned".
3. New query khác, dán `seed.sql` > Run. Kỳ vọng: "Success" (dữ liệu giả: 3 chuyến, 4 món, 6 đơn, 4 khoản chi phí).
3b. New query khác, dán `migrations/0002_update_order.sql` > Run (hàm cho khách sửa đơn). Có thể chạy ngay sau bước 2, không cần chờ seed.
3c. New query khác, dán `migrations/0003_update_order_admin.sql` > Run (hàm cho admin sửa đơn).
3d. New query khác, dán `migrations/0004_one_order_per_phone.sql` > Run (mỗi SĐT chỉ 1 đơn đang hiệu lực trong 1 chuyến). Nếu báo "Có SĐT đang có nhiều đơn trong cùng một chuyến" thì hủy hoặc xóa bớt đơn trùng (chỉ để lại 1) rồi chạy lại.
4. Mở **Table Editor** để xem: `trips` 3 dòng, `orders` 6 dòng, `order_items` 13 dòng.

Chạy lại `seed.sql` lần 2 sẽ tự bỏ qua, không nhân đôi dữ liệu. Muốn làm lại từ đầu: Database > xóa các bảng (hoặc tạo project dev mới) rồi chạy lại cả 2 file.

## Tạo tài khoản admin (làm tay, sau khi có bảng)

1. Authentication > Users > **Add user** > Create new user (nhập email + mật khẩu, bật Auto Confirm User).
2. Chép **User UID** của user vừa tạo, rồi chạy trong SQL Editor (thay UID):

```sql
insert into public.admins (user_id) values ('DÁN-USER-UID-VÀO-ĐÂY');
```

Việc tắt "Allow new users to sign up" làm ở Authentication > Sign In / Providers.

## Ghi chú

- Mọi bảng bật RLS và **không có policy** cho `anon`/`authenticated`: trình duyệt không đọc/ghi trực tiếp được. App dùng service key ở server.
- Mã đơn `HUE-0142` sinh bằng sequence `order_code_seq`; token link đơn là 20 ký tự ngẫu nhiên, hai thứ khác nhau.
- Bucket Storage `shop-images` (công khai để xem) chứa ảnh món và ảnh QR; upload chỉ làm ở server.
- Trạng thái thanh toán và "đã chốt" không lưu, app tự suy ra.
