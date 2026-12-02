# Tiến độ dự án Món Huế Avenue

_Cập nhật lần cuối: 02/12/2026 (thêm xóa chuyến). Mỗi khi xong một bước hoặc có thay đổi lớn, cập nhật file này (và nhắc ghi quyết định mới vào `docs/dac-ta.md`)._

## Tóm tắt

**Toàn bộ chức năng MVP (mục 4 đặc tả) đã code xong** và đã kiểm tra bằng dữ liệu giả trên project Supabase dev. Chưa nhận đơn thật: còn phải chọn hosting cho phép thương mại và dựng project Supabase prod (xem "Việc tiếp theo").

## Các bước theo mục 9 đặc tả

| Bước | Nội dung | Trạng thái |
| --- | --- | --- |
| 1 | Khung Next.js + TypeScript + Tailwind, kết nối Supabase | Xong |
| 2 | SQL tạo bảng, RLS, dữ liệu mẫu (`0001_schema.sql`, `seed.sql`) | Xong |
| 3 | Trang đặt hàng của khách: menu, giỏ hàng, form, màn xác nhận | Xong |
| 4 | Trang đơn: xem trạng thái, hủy, sửa (`0002`), khối QR chuyển khoản, tra cứu SĐT + mã đơn | Xong |
| 5 | Đăng nhập admin, kiểm tra quyền qua bảng `admins` | Xong |
| 6 | Quản lý chuyến, menu (kèm upload ảnh), cấu hình shop | Xong |
| 7 | Danh sách đơn (lọc, đổi trạng thái hàng loạt), sửa đơn của admin (`0003`), thêm đơn thủ công, Cần mua, Giao | Xong |
| 8 | Thanh toán: bản đầu, khách chuyển khoản hoặc tiền mặt sau khi nhận hàng, admin tự đánh dấu | Xong (cải tiến để sau) |
| 9 | Đóng chuyến, mở lại chuyến, chi phí, lãi lỗ | Xong |
| 10 | Sao chép chuyến | Xong |

**Làm thêm ngoài danh sách bước:** mỗi SĐT chỉ đặt 1 đơn mỗi chuyến, xóa chuyến (dọn chuyến rác, có xác nhận gõ tên khi chuyến có đơn), trang 404 và lỗi bằng tiếng Việt, đầu trang cố định có nút Quay lại và bấm về trang chủ, giỏ hàng không mất khi bấm Back, biểu tượng tab (favicon).

## Đã chạy trên Supabase dev

- `supabase/migrations/0001_schema.sql`, `0002_update_order.sql`, `0003_update_order_admin.sql`.
- **Chờ chạy:** `0004_one_order_per_phone.sql` (mỗi SĐT chỉ 1 đơn đang hiệu lực trong 1 chuyến). Code đã sẵn sàng; chạy xong file này thì quy tắc mới được chặn tuyệt đối cả khi hai người đặt cùng lúc.
- `supabase/seed.sql` (dữ liệu giả lấy từ bản thiết kế PDF).
- Đã tạo tài khoản admin và thêm vào bảng `admins`; đã tắt đăng ký công khai.

## Bản đồ trang

**Khách:** `/` (chuyển sang chuyến đang mở), `/chuyen/<slug>` (đặt hàng), `/dat-xong/<token>` (xác nhận), `/don/<token>` (trang đơn), `/don/<token>/sua` (sửa đơn), `/tra-cuu`.

**Admin** (`/quan-ly`): `dang-nhap`, danh sách chuyến, `lich-su`, `cau-hinh`, `chuyen/moi` (có `?sao-chep=<id>`), và với mỗi chuyến `chuyen/<id>/`: `don` (+ `don/<orderId>`, `don/moi`), `menu` (+ `menu/moi`, `menu/<itemId>/sua`), `can-mua`, `giao`, `lai-lo` (+ `lai-lo/chi-phi/moi`, `chi-phi/<id>/sua`), `sua`.

## Việc tiếp theo

**Trước khi nhận đơn thật (không phải code):**
1. Chọn hosting cho phép thương mại (Vercel Hobby chỉ dùng phi thương mại).
2. Tạo project Supabase **prod** riêng: chạy 3 file migration (không chạy `seed.sql`), tạo admin, tắt đăng ký công khai, bật giới hạn đăng nhập sai, kiểm tra gói (tạm dừng, sao lưu).
3. Đặt biến môi trường trên hosting (xem `.env.example`), deploy, mua tên miền.
4. Điền cấu hình shop thật (tên liên hệ, SĐT, Zalo, ngân hàng) và upload ảnh QR thật.
5. Xóa dữ liệu test ở dev (chuyến "Test" và các đơn đặt thử).

**Kiểm tra:**
- So giao diện với 2 file PDF bằng mắt (mới đối chiếu được chữ, chưa so bố cục và màu).
- Thử trên điện thoại thật: chọn ảnh, ô chọn giờ, sao chép, bấm Gọi và Zalo.

**Tùy chọn:**
- Thêm ESLint và test tự động cho các hàm tính tiền, ngày giờ (`paymentStatus`, `canCustomerModify`, `normalizePhone`, đổi giờ Việt Nam...).
- Chạy `/security-review` trước khi go-live.
- Gỡ bớt các link nhỏ "← ..." trong từng trang vì đã có nút Quay lại trên đầu trang (chưa quyết).
- Link đơn hết hiệu lực sau 30 ngày kể từ khi đóng chuyến (đặc tả ghi "tùy chọn", chưa làm).

**Để làm sau (mục 5 đặc tả):** QR động VietQR, tự động đối soát chuyển khoản, danh bạ khách, đặt lại đơn cũ, tin nhắn tạo sẵn gửi Zalo, xuất Excel, PWA cho admin, chống spam... Riêng thanh toán, quyết định ngày 02/12/2026: giữ nguyên bản đầu (khách chuyển khoản sau, admin đánh dấu đã trả), cải tiến sau.

## Tình trạng git

- Commit đầu tiên: `76d47f1` "Dựng web đặt hàng theo chuyến Món Huế Avenue (MVP)".
- Sau commit đó đã có thay đổi **chưa commit**: đầu trang cố định và nút Quay lại, bước lịch sử cho giỏ hàng, `icon.svg`, xóa chuyến, sửa lỗi xóa nhầm ảnh dùng chung, `docs/tien-do.md`, ghi chú trong `CLAUDE.md`.
- Repo **chưa có remote** (chưa push lên GitHub).

## Cách chạy và kiểm tra

```powershell
npm run dev          # chạy thử tại http://localhost:3000
npm run build        # kiểm tra build
npm run typecheck    # kiểm tra kiểu TypeScript
```

Biến môi trường: sao chép `.env.example` thành `.env.local` rồi điền (không commit). Hướng dẫn SQL và tạo admin: `supabase/README.md`.

## Ghi chú cần nhớ

- Chạy `npm run build` trong lúc `npm run dev` đang mở có thể làm server dev giữ bản cũ của vài file; nếu giao diện lạ thì tắt và chạy lại `npm run dev`.
- Mã đơn trong DB dev đã nhảy số do test (đơn mới tiếp theo không còn là `HUE-0148`); project prod mới sẽ đếm lại từ đầu.
- Tài liệu chính: `docs/dac-ta.md` (nguồn sự thật, nhật ký quyết định mục 11), `CLAUDE.md` (quy tắc làm việc và ghi chú kỹ thuật).
