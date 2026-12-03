# CLAUDE.md – Món Huế Avenue

Web app đặt hàng theo chuyến cho shop đồ Huế xách tay về Sài Gòn. Stack: Next.js + TypeScript + Supabase.

## Đọc trước khi làm bất cứ việc gì

1. `docs/dac-ta.md` là nguồn sự thật duy nhất: nghiệp vụ, mô hình dữ liệu, bảo mật, nhật ký quyết định (mục 11), giao diện khách (mục 12), giao diện admin (mục 13). **Luôn đọc lại trước khi bắt đầu một tác vụ mới.**
2. `docs/` còn có 2 file PDF thiết kế (giao diện khách 6 màn, giao diện admin 10 màn). Đọc khi làm giao diện tương ứng.
   Dữ liệu trong bản thiết kế (món, giá, ngày, tên khách, chi phí) chỉ là số liệu mẫu, có thể dùng làm dữ liệu seed để test.

## Cách làm việc với chủ dự án

- Chủ dự án biết Java và PHP sơ sơ, **chưa quen Next.js, React, Supabase**. Viết code dễ đọc, đặt tên rõ, comment tiếng Việt ngắn gọn.
- Khi dùng khái niệm mới (Server Action, RLS, middleware, Server/Client Component...), giải thích ngắn kèm so sánh với Java/PHP.
- Làm từng bước nhỏ, mỗi bước chạy được và nói rõ cách kiểm tra, rồi mới sang bước sau. Không dựng cả dự án một lượt.
- Trước khi viết nhiều code, nói ngắn gọn bạn định làm gì và những file nào sẽ đổi.
- Trả lời bằng tiếng Việt. Tên bảng, cột, biến, hàm bằng tiếng Anh; comment và chữ trên giao diện bằng tiếng Việt.

## Quyết định mới và mâu thuẫn

- Khi có quyết định mới (nghiệp vụ, dữ liệu, giao diện), **nhắc chủ dự án cập nhật vào `docs/dac-ta.md`** (nhật ký quyết định mục 11 và mục liên quan). Có thể soạn sẵn nội dung cần thêm, nhưng không tự sửa đặc tả khi chưa được đồng ý.
- Nếu đặc tả và PDF mâu thuẫn thì **hỏi chủ dự án**, trừ những chỗ đặc tả đã ghi rõ là thay thế PDF (mục "Lưu ý khi code từ PDF" ở mục 12 và 13).
- Không tự thêm tính năng ngoài phạm vi MVP (mục 4). Những gì ở mục 5 "Làm sau" thì chưa làm.

## Giao diện

- Mobile-first, khổ 390 px; trên máy tính căn giữa, rộng tối đa khoảng 480 px.
- Tailwind CSS, font Inter (subset `vietnamese`), bảng màu và kích thước theo mục 12 đặc tả.
- Nút bấm cao tối thiểu 44 px; chữ to, dễ đọc cho người dùng không rành công nghệ.
- Tiền định dạng `vi-VN` (ví dụ `330.000đ`), lưu là số nguyên đồng.
- Trạng thái luôn có chữ, không chỉ dựa vào màu.

## Quy tắc bắt buộc về bảo mật và dữ liệu

- **Mọi thao tác của khách** (đặt, xem, sửa, hủy, tra cứu) đi qua server (Server Actions hoặc Route Handlers) dùng service key. Không mở quyền `anon` cho `orders` và `order_items`; bật RLS.
- **Không bao giờ** đưa service key hay biến môi trường bí mật xuống trình duyệt.
- **Khóa sửa/hủy đơn kiểm tra ở server** cho mọi yêu cầu, không chỉ ẩn nút (điều kiện ở mục 6 đặc tả).
- **Quyền admin** kiểm tra qua bảng `admins` ở mọi trang `/quan-ly` và mọi thao tác sửa dữ liệu, không chỉ dựa vào việc đã đăng nhập.
- Token link đơn ngẫu nhiên, từ 12 ký tự; không dùng id tăng dần. Mã đơn (`HUE-0142`) khác token.
- Tên liên hệ, SĐT, link Zalo, thông tin thanh toán lấy từ `shop_settings`, **không ghi cứng trong code**.
- Thời gian lưu `timestamptz`; so sánh hạn chốt và hiển thị theo `Asia/Ho_Chi_Minh` (server chạy UTC).
- Trạng thái thanh toán không lưu; suy ra từ `amount_paid` và tổng tiền. "Đã chốt" của chuyến không lưu; suy ra từ hạn chốt.
- Giá tại thời điểm đặt lưu ở `order_items`, đổi giá món sau không làm sai đơn cũ.
- Đơn đã hủy không tính vào cần mua, danh sách giao, doanh thu.

## Giai đoạn hiện tại

- Chỉ test với **dữ liệu giả**. Chưa nhận đơn thật cho đến khi chọn xong hosting cho phép thương mại (xem mục 8 đặc tả).
- Dùng project Supabase riêng cho dev và prod; không dùng dữ liệu khách thật ở dev.
- Không commit file `.env`, khóa API hay mật khẩu. Cung cấp file `.env.example` liệt kê tên biến, không chứa giá trị thật.

## Tiến độ

`docs/tien-do.md` ghi đã làm đến bước nào, việc tiếp theo và tình trạng git. **Cập nhật file đó mỗi khi xong một bước hoặc có thay đổi lớn.**

## Thứ tự làm (theo mục 9 đặc tả)

Khung Next.js + Supabase → SQL tạo bảng + RLS + dữ liệu mẫu → trang đặt hàng → trang đơn → đăng nhập admin → quản lý chuyến/menu → bảng tổng hợp (cần mua, giao) → thanh toán → đóng chuyến và lãi lỗ → sao chép chuyến.

## Ghi chú về repo

Cập nhật file này mỗi khi có thay đổi đáng kể.

- Stack: Next.js (App Router, thư mục `src/`), React, TypeScript, Tailwind v4 (màu khai báo trong `src/app/globals.css`), `@supabase/supabase-js` + `@supabase/ssr`.
- Lệnh: `npm run dev` (chạy thử, http://localhost:3000), `npm run build`, `npm run typecheck`.
- Biến môi trường: sao chép `.env.example` thành `.env.local` rồi điền (không commit).
- Supabase: `src/lib/supabase/admin.ts` (service key, chỉ server, dùng cho mọi thao tác của khách), `src/lib/supabase/server.ts` (anon key + cookie, dùng cho đăng nhập admin).
- Trang khách đã làm: `/` (chuyển sang chuyến đang mở), `/chuyen/[slug]` (menu + giỏ + form, `order-form.tsx` là Client Component, `actions.ts` là Server Action `placeOrder`), `/dat-xong/[token]` (xác nhận đơn). Hàm dùng chung: `src/lib/format.ts` (tiền, giờ VN), `trips.ts`, `shop.ts`.
- Các trang đọc DB phải có `export const dynamic = "force-dynamic"` để không bị dựng sẵn lúc build.
- `/don/[token]` (trang đơn chỉ đọc + khối QR + khung liên hệ + nút Hủy đơn, Server Action `cancelOrder`), `/tra-cuu` (tra cứu SĐT + mã đơn). Logic dùng chung ở `src/lib/orders.ts`: `canCustomerModify` (điều kiện khóa sửa/hủy, dùng cả ở giao diện lẫn server), `paymentStatus`, `normalizeOrderCode`; `src/lib/phone.ts`: `normalizePhone`.
- Sửa đơn của khách: `/don/[token]/sua` dùng lại `OrderForm` với prop `edit`; Server Action `updateOrder` gọi hàm SQL `update_order_by_customer` (`supabase/migrations/0002_update_order.sql`, một transaction, khóa dòng, kiểm tra lại điều kiện; món cũ giữ giá cũ). Kiểm tra form dùng chung ở `src/lib/order-input.ts`.
- Admin: `/quan-ly/dang-nhap` (đăng nhập, Server Action `login`), `/quan-ly/(admin)/...` (nhóm trang được bảo vệ bởi `requireAdmin()` ở `layout.tsx`). `src/lib/auth.ts`: `getAdminUser`/`requireAdmin` (đã đăng nhập VÀ có trong bảng `admins`). `src/proxy.ts` chỉ làm mới phiên Supabase, không kiểm quyền. Mọi Server Action sửa dữ liệu admin phải tự gọi `requireAdmin()` ở dòng đầu (layout không bảo vệ Server Action). Trang admin mới đặt trong `src/app/quan-ly/(admin)/`.
- Quản lý chuyến (bước 6 lượt 1): `/quan-ly` (danh sách chuyến), `/quan-ly/lich-su`, `/quan-ly/chuyen/moi`, `/quan-ly/chuyen/[id]` (+ `/sua`). Server Action `createTrip`/`updateTrip` ở `src/app/quan-ly/(admin)/chuyen/actions.ts`, form dùng chung `trip-form.tsx`. Giờ nhập ở ô `datetime-local` được hiểu là giờ Việt Nam (`fromVnInputValue`/`toVnInputValue` trong `format.ts`). Thống kê đơn/doanh thu/lãi: `src/lib/admin-trips.ts`. Chưa làm: đóng/mở lại chuyến (bước 9), nút "Sao chép chuyến" (bước 10).
- Menu và cấu hình (bước 6 lượt 2): `/quan-ly/chuyen/[id]/menu` (+ `/menu/moi`, `/menu/[itemId]/sua`; Server Action `createItem`/`updateItem`/`toggleItemActive` ở `menu/actions.ts`), `/quan-ly/cau-hinh` (Server Action `saveSettings`, có nút Đăng xuất). Chuyến đã đóng thì không sửa menu. Thanh chuyển mục ở đáy: `src/components/trip-nav.tsx` (thêm tab khi làm xong màn mới). Ảnh: trình duyệt thu nhỏ bằng canvas (`src/components/image-field.tsx`), server kiểm tra chữ ký file + tối đa 2MB rồi đưa lên bucket `shop-images` (`src/lib/upload.ts`); `next.config.ts` nâng `serverActions.bodySizeLimit` lên 4mb. Link Zalo chỉ nhận http/https. Không có chức năng xóa món (chỉ bật/tắt bán).
- Đơn của admin (bước 7 lượt 1): "Mở chuyến" vào `/quan-ly/chuyen/[id]/don` (màn 5: tóm tắt, lọc `?loc=`, hàng loạt); `/don/[orderId]` (màn 6), `/don/moi` (thêm đơn thủ công, nguồn `manual`). Server Action ở `don/actions.ts` (`createManualOrder`, `updateOrderAsAdmin` gọi hàm SQL `update_order_by_admin` trong `supabase/migrations/0003_update_order_admin.sql`, `cancelOrderAsAdmin`, `bulkSetStatus`). Admin không bị hạn chốt, chỉ bị khóa khi chuyến đã đóng. Nhãn trạng thái/`paymentStatus` dùng chung ở `src/lib/order-labels.ts` (không server-only); đọc đơn cho admin ở `src/lib/admin-orders.ts`. `/quan-ly/chuyen/[id]` chỉ chuyển hướng sang `/don`.
- Cần mua và Giao (bước 7 lượt 2): `/quan-ly/chuyen/[id]/can-mua` (cộng dồn theo món, tên đầy đủ của khách, tick `items.purchased` qua `setItemPurchased`, chỉ là checklist) và `/giao` (sắp theo số phòng kiểu tự nhiên, tên ngắn của món, tick đã giao qua `setDelivered`: tick thì `delivered` (hỏi đã thu đủ thì `amount_paid = tổng`), bỏ tick thì về `ready`). Cả hai bỏ qua đơn hủy và khóa khi chuyến đã đóng. Đầu trang chuyến dùng chung `src/components/trip-header.tsx`; thêm tab mới vào `trip-nav.tsx`.
- Lãi lỗ, chi phí, đóng/mở lại chuyến (bước 8-9): `/quan-ly/chuyen/[id]/lai-lo` (tổng quan, danh sách chi phí, lãi từng món theo vốn dự kiến, khung `TripStatusBox`), `/lai-lo/chi-phi/moi` và `/chi-phi/[expenseId]/sua`. Server Action ở `lai-lo/actions.ts`: `createExpense`/`updateExpense`/`deleteExpense` (khóa khi chuyến đóng), `closeTrip` (chỉ từ `open`), `reopenTrip` (chỉ từ `closed`, về `open`). Xóa chuyến: `deleteTrip(tripId, confirmName)` cùng file, giao diện `delete-trip-section.tsx` ở cuối tab Lãi lỗ: xóa đơn rồi xóa chuyến (khóa ngoại orders→trips là RESTRICT), chuyến có đơn phải gõ đúng tên (kiểm tra ở server), chuyến đã đóng mà có đơn/chi phí phải mở lại trước. Ảnh món dọn bằng `deleteImageIfUnused` (`src/lib/upload.ts`) vì Sao chép chuyến chép chung link ảnh: chỉ xóa file khi không còn món nào dùng. Nhãn loại chi phí ở `src/lib/expense-labels.ts`.
- Sao chép chuyến (bước 10): nút ở thẻ chuyến đã đóng (`trip-card.tsx`) mở `/quan-ly/chuyen/moi?sao-chep=<id>`: form điền sẵn tên, ghi chú, chọn sẵn "sao chép menu"; ngày để trống. Tạo chuyến vẫn qua `createTrip` (`copy_from`).
- 404 và lỗi tiếng Việt: `src/app/not-found.tsx`, `src/app/quan-ly/not-found.tsx`, `error.tsx`, `global-error.tsx`. Các trang khách (`/don/[token]`, `/don/[token]/sua`, `/dat-xong/[token]`, `/chuyen/[slug]`) khi link sai thì render thẳng `NotFoundContent` (không gọi `notFound()`), vì `notFound()` trong trang chỉ dựng nội dung phía trình duyệt, HTML từ server trống; đổi lại link sai trả HTTP 200. Trang admin vẫn dùng `notFound()`.
- Đầu trang: `src/components/shop-header.tsx` là Client Component, thanh xanh chuyển sắc có ô logo hình chiếc lá (`LeafIcon`, cùng kiểu với `src/app/icon.svg`), DÍNH ở trên cùng (`sticky top-0`; khu quản lý dùng tông xanh đậm hơn `primary-dark`), bấm logo/tên shop về trang chủ (khách `/`, khu quản lý `/quan-ly`, suy ra từ `usePathname`), có nút Quay lại (`history.back()`, nếu URL không đổi sau 300ms thì về trang chủ). Màn giỏ hàng trong `order-form.tsx` có một bước lịch sử riêng (`#gio-hang`) để Back chỉ về menu, giỏ không mất. Các trang vẫn còn link nhỏ "← ..." riêng, có thể gỡ bớt.
- Thử giao diện bằng trình duyệt thật: Edge có sẵn ở `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`; dùng `playwright-core` (cài ở thư mục tạm, không đưa vào dự án) với `chromium.launch({ executablePath, headless: true })`.
- Khi cần thử bản production: `npx next build` rồi `npx next start -p 3111`; tắt bằng cách tìm PID đang nghe cổng 3111 (`Get-NetTCPConnection -LocalPort 3111`), vì `pkill` trên Windows không chắc tắt được.
- Lưu ý khi test: chạy `next build` trong lúc `npm run dev` đang mở có thể làm dev server giữ bản cũ của vài file; nếu giao diện lạ thì tắt và chạy lại `npm run dev`.
- Một SĐT chỉ có một đơn (chưa hủy) trong một chuyến: chỉ mục duy nhất một phần `orders_one_active_per_phone_per_trip` (`supabase/migrations/0004_one_order_per_phone.sql`) làm chốt chặn cuối; code kiểm tra trước bằng `findActiveOrderByPhone` (`src/lib/orders.ts`) rồi bắt lỗi `23505` (`UNIQUE_VIOLATION`) cho trường hợp đặt cùng lúc. Lời nhắn cho khách KHÔNG nói mã đơn cũ (tránh lộ thông tin); lời nhắn cho admin có mã đơn. Đơn đã hủy không tính, nên đặt lại sau khi hủy vẫn được.
- Database: `supabase/migrations/0001_schema.sql` (bảng, RLS, mã đơn), `supabase/seed.sql` (dữ liệu giả), hướng dẫn chạy ở `supabase/README.md`. Dán thủ công vào SQL Editor của Supabase.
- Giá trị trong DB (tiếng Anh): trips.status `draft|open|closed`; orders.status `received|purchased|in_transit|ready|delivered|cancelled`; orders.source `web|manual`; expenses.category `purchase|shipping|ice|styrofoam|fuel|other`. SĐT lưu chỉ gồm chữ số.
- Alias import: `@/` trỏ tới `src/`.
