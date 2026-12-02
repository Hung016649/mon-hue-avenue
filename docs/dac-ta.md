# Đặc tả: Món Huế Avenue – Web đặt hàng theo chuyến

_Tài liệu gốc của dự án. Mọi quyết định mới phải được cập nhật vào đây. Bản này đã finalize yêu cầu, sẵn sàng để code._

## 1. Mục tiêu

Vợ của chủ dự án nhập đồ Huế (nem chả, bánh lọc...) về Sài Gòn bán, dưới tên shop **Món Huế Avenue**. Hiện đăng Zalo "sắp về Huế, nhận mua theo yêu cầu" rồi đếm tin nhắn thủ công. Web app thay thế quy trình đó: một link duy nhất cho mỗi chuyến, khách tự đặt, hệ thống tổng hợp đơn, công nợ và lãi lỗ.

Giá trị đầu tiên là vợ bán được nhiều hơn và đỡ mệt hơn. Về sau có thể mở rộng cho những người bán xách tay/order theo chuyến khác.

## 2. Người dùng

- **Admin (vợ chủ dự án):** duy nhất một người, đăng nhập bằng email + mật khẩu. Tài khoản do chủ dự án tạo tay trong Supabase; **tắt đăng ký công khai**. Quyền admin xác định bằng bảng `admins` (chứa user id được phép), kiểm tra ở server.
- **Khách vãng lai:** không có tài khoản. Phần lớn là bà nội trợ dùng điện thoại, vào bằng link gửi qua Zalo.
- **Phạm vi giao hàng:** chỉ giao trong một tòa/khu nhà, nên khách bắt buộc nhập **số phòng**. Không có ô địa chỉ và không ghi tên tòa trên trang đặt hàng (có thể thêm sau).

## 3. Luồng chính

1. Admin tạo chuyến: tên, ngày đi, ngày chốt đơn, ngày giao ở Sài Gòn.
2. Admin lên menu của chuyến: món, giá, ảnh, đơn vị (cây, cái, kg...).
3. Admin gửi một link duy nhất cho khách (Zalo, group).
4. Khách chọn món, số lượng, điền **tên, SĐT, số phòng, ghi chú**. Đặt xong nhận một link riêng của đơn.
5. Hết hạn chốt, chuyến tự khóa đặt/sửa đối với khách.
6. Admin xem bảng tổng hợp: danh sách cần mua và danh sách giao. Đi Huế mua hàng.
7. Admin cập nhật trạng thái đơn (đã mua, đang về SG, sẵn sàng giao, đã giao) và trạng thái thanh toán.
8. Admin thu tiền, nhập chi phí, đóng chuyến, xem lãi lỗ.
9. Chuyến sau: sao chép chuyến cũ, chỉ sửa ngày.

## 4. Chức năng bản đầu (MVP)

**Phía khách**

- Trang đặt hàng theo chuyến: xem menu có ảnh và giá, chọn số lượng, giỏ hàng, form thông tin (tên, SĐT, số phòng là ô nhập text, ghi chú).
- Trang xác nhận đơn sau khi đặt.
- Trang đơn (link riêng): xem trạng thái, sửa/hủy khi đủ điều kiện (mục 6); khối thanh toán có mã QR chuyển khoản khi hàng sẵn sàng giao.
- Màn hình tra cứu đơn riêng, mở từ dòng "Đã đặt rồi? Xem hoặc sửa đơn" ở trang đặt hàng: nhập SĐT + mã đơn (cho khách mất link).
  **Phía admin**

- Đăng nhập.
- Tạo/sửa chuyến, menu (món, giá, ảnh, bật/tắt món).
- Danh sách đơn của chuyến, sửa đơn, thêm đơn thủ công (khách đặt qua Zalo/điện thoại).
- Bảng tổng hợp cần mua (cộng dồn theo món, có ô tick đã mua, kèm vốn dự kiến) và danh sách giao (sắp theo số phòng; mỗi khách đặt gì, tổng tiền, cần thu bao nhiêu; ô tick đã giao).
- Đổi trạng thái đơn hàng loạt cho cả chuyến.
- Thanh toán: chưa trả / đã cọc / đã trả đủ.
- Đóng chuyến, nhập chi phí, xem doanh thu, chi phí, lãi lỗ (tổng và từng món).
- Sao chép chuyến cũ.
- Xóa chuyến (dọn chuyến rác, có xác nhận; xem mục 6).
- Chuyến đã đóng: lịch sử, khóa chỉnh sửa (có nút mở lại).
- Cấu hình shop: tên shop, tên liên hệ, SĐT, link Zalo, thông tin thanh toán (ảnh QR, ngân hàng, số tài khoản, tên chủ tài khoản).

## 5. Làm sau (chưa làm ở bản đầu)

- Danh bạ khách tự động và lịch sử mua.
- Đặt lại đơn cũ một chạm; tự điền thông tin khách cũ.
- Đoạn tin nhắn tạo sẵn để copy gửi Zalo; thông báo chuyến mới cho khách ruột.
- Xin phản hồi / chấm sao sau khi giao.
- Xuất Excel.
- Gửi xác nhận qua Zalo OA / SMS; cổng thanh toán.
- QR động (VietQR) có sẵn số tiền và mã đơn, tạo bằng thư viện ngay trong code (không dùng dịch vụ bên thứ ba); khi làm chỉ cần thêm mã ngân hàng vào cấu hình shop.
- Tự động đối soát chuyển khoản (API thanh toán của ngân hàng/VietQR, có thể mất phí).
- PWA cho admin (thêm vào màn hình chính).
- Mở rộng cho nhiều người bán (bảng `admins` phát triển thành bảng quản lý nhiều shop).
- Giới hạn số lượng theo món (tồn kho). Hiện shop mua theo số khách đặt nên không cần.
- Chức năng xóa/ẩn danh khách theo yêu cầu. Khi cần, admin xóa tay trong Supabase.
- Chống spam: giới hạn tra cứu sai, chống bot ở form đặt hàng.
- Dòng đồng ý thu thập thông tin cá nhân dưới form.

## 6. Quy tắc nghiệp vụ

**Link đơn của khách**

- Mỗi đơn có một token ngẫu nhiên, dài từ 12 ký tự trở lên (ví dụ `/don/a8f3k2x9q1mz`). Không dùng id tăng dần. Token là lớp bảo vệ chính của trang đơn.
- Trang đơn hiển thị **đầy đủ** SĐT và số phòng, không che. (Bản thiết kế màn khách 4 và 5 đang che mẫu `09xx xxx 123`, `A1xxx`; quyết định 01/12/2026 thay thế, code theo quy tắc này.)
- **Mã đơn** (ví dụ `HUE-0142`) là mã ngắn cho khách dễ nhớ, khác với token của link riêng. Đánh số liên tục toàn hệ thống, 4 chữ số, tự dài ra khi quá 9999. Tra cứu phải nhập đủ cả SĐT và mã đơn.
- **Một SĐT chỉ đặt một đơn trong một chuyến.** Chỉ tính đơn chưa hủy: khách hủy rồi vẫn đặt lại được; cùng SĐT ở chuyến khác thì được. Kiểm tra ở server (báo lỗi dễ hiểu) và có chỉ mục duy nhất ở database làm chốt chặn cuối (cả khi hai người đặt cùng lúc). Khách đặt trùng được hướng dẫn dùng "Xem hoặc sửa đơn" và liên hệ shop nếu mất mã đơn; lời nhắn **không nói mã của đơn cũ** (tránh lộ thông tin). Admin thêm đơn thủ công hoặc đổi SĐT trùng thì được báo mã đơn đang giữ SĐT; admin cũng không khôi phục được đơn đã hủy khi SĐT đó đã có đơn khác.
- Bản đầu **không** giới hạn số lần tra cứu sai và không có chống bot (quyết định của chủ dự án; xem mục 5).
  **Khách sửa/hủy đơn**

- Khách chỉ sửa/hủy được khi đủ cả ba điều kiện: chuyến đang mở và chưa quá hạn chốt; đơn còn ở trạng thái "đã nhận"; đơn **chưa có tiền cọc hoặc tiền trả** (đã có tiền thì liên hệ shop, vì chưa có quy định hoàn tiền).
- Khách sửa được: tên, số phòng, ghi chú, món và số lượng. Không đổi SĐT (vì là khóa tra cứu).
- Món đã đặt giữ giá cũ; món thêm mới lấy giá hiện tại.
- Không đủ điều kiện: trang đơn chỉ đọc, ẩn nút sửa/hủy; hiện dòng "Đơn đã chốt, cần thay đổi vui lòng liên hệ {tên liên hệ}" kèm nút gọi/nhắn Zalo. Tên, SĐT, link Zalo lấy từ cấu hình shop (`shop_settings`), **không ghi cứng trong code**.
- **Việc khóa phải kiểm tra ở server** cho mọi yêu cầu sửa/hủy, không chỉ ẩn nút trên giao diện.
- Đơn đã hủy: khách vẫn mở được link, thấy trạng thái "Đã hủy", chỉ đọc.
  **Admin sửa đơn**

- Admin không bị hạn chốt: sửa được đơn sau hạn chốt.
- Chuyến đã đóng: admin phải bấm **Mở lại chuyến** trước rồi mới sửa, để số liệu đã chốt không bị sửa nhầm. (Ghi chú ở màn admin 6 trong bản thiết kế cần sửa cho khớp.)
  **Trạng thái chuyến**

- Lưu 3 trạng thái: `draft` (nháp, khách chưa thấy), `open` (mở), `closed` (đã đóng).
- "Đã chốt" **không lưu**, suy ra từ hạn chốt: chuyến `open` mà quá hạn thì khách chỉ đọc. Không cần job chạy nền.
- Nút "Tạo chuyến" tạo chuyến `open`; "Lưu nháp" tạo chuyến `draft`.
  **Đóng chuyến**

- Đóng chuyến là đổi trạng thái sang `closed`, **không xóa dữ liệu**.
- Link đặt hàng của chuyến đã đóng hiển thị: "Chuyến này đã đóng, hẹn chuyến sau nhé".
- Có thể cho link đơn hết hiệu lực sau khoảng 30 ngày kể từ khi đóng chuyến (tùy chọn).
  **Thanh toán**

- Chỉ lưu **số tiền đã trả** (`amount_paid`). Trạng thái tự suy ra: 0 → chưa trả; lớn hơn 0 và nhỏ hơn tổng → đã cọc; từ tổng trở lên → đã trả đủ. Còn thiếu = tổng − đã trả.
- Ba nút trên màn admin 6 chỉ là phím tắt điền số tiền (chưa trả = 0, đã trả đủ = tổng tiền; đã cọc để admin nhập số).
- Khi sửa món làm tổng tiền đổi, trạng thái tự cập nhật theo công thức trên.
- **Thu tiền sau khi nhận hàng** là mặc định. Khách trả bằng chuyển khoản (quét QR) hoặc tiền mặt khi nhận hàng. Admin vẫn ghi "đã cọc" thủ công nếu muốn thu trước (ví dụ khách đặt nhiều).
- **Khối thanh toán trên trang đơn của khách** hiện khi đồng thời: đơn ở trạng thái "sẵn sàng giao" hoặc "đã giao"; đơn chưa hủy; còn thiếu tiền; shop đã cấu hình thông tin thanh toán. Nội dung: ảnh QR; tên ngân hàng, số tài khoản, tên chủ tài khoản (kèm nút sao chép số tài khoản); số tiền còn thiếu và nội dung chuyển khoản là mã đơn (ví dụ `HUE-0142`), cả hai in to và có nút sao chép.
- Bản đầu dùng **ảnh QR tĩnh** admin upload (khách tự gõ số tiền và nội dung nên trang hiển thị rõ hai thứ này).
- Không có đối soát tự động: admin xem tiền về tài khoản (đối chiếu theo mã đơn) rồi tự nhập số tiền đã trả.
  **Trạng thái đơn và các thao tác tổng hợp**

- Trạng thái đơn: đã nhận → đã mua → đang về SG → sẵn sàng giao → đã giao / đã hủy. Admin đổi tay từng đơn.
- Có nút **đổi trạng thái hàng loạt cho cả chuyến** (ví dụ "tất cả → Đang về SG"), vì sửa từng đơn rất mệt.
- Ô tick ở màn Cần mua chỉ là checklist riêng theo từng món (cột `purchased` ở `items`), không tự đổi trạng thái đơn.
- Tick "Đã giao" ở màn Giao đổi đơn sang "đã giao" và hỏi luôn "Đã thu đủ tiền chưa?" (nếu còn thiếu).
  **Đơn đã hủy**

- Vẫn hiện trong danh sách admin với nhãn "Đã hủy", có bộ lọc riêng, không tính tiền.
- Không tính vào bảng cần mua, danh sách giao và doanh thu.
  **Số lượng và tồn kho**

- Số lượng là số nguyên. Hàng bán theo cân thì chia thành gói (ví dụ "gói 500g").
- Không giới hạn số lượng đặt: shop chốt đơn rồi mới đi mua theo đúng số khách đặt.
  **Tổng hợp và lãi lỗ**

- Doanh thu = tổng (số lượng × giá tại thời điểm đặt) của các đơn không hủy. Chi phí = tổng các khoản trong bảng `expenses` của chuyến. Lãi = doanh thu − chi phí; biên lãi = lãi / doanh thu.
- Lãi từng món = doanh thu món − vốn món (số lượng × giá vốn dự kiến). Chi phí chung (vận chuyển, đá lạnh, thùng xốp...) chỉ trừ ở tổng, không chia cho từng món.
- Vốn từng món là số dự kiến còn chi phí mua hàng là số thật, nên hai con số này có thể lệch nhau nếu mua hàng thật khác dự kiến.
- Tiền là số nguyên đồng (VND), không dùng số thập phân.
  **Hiển thị tên**

- Màn Cần mua hiện tên đầy đủ của khách (không cắt rút gọn).
- Món có thêm tên ngắn `short_name` (tùy chọn) để dùng ở chỗ hẹp như màn Giao (ví dụ "Nem chả", "Tré"); không có thì dùng tên đầy đủ.
  **Dữ liệu**

- Giữ toàn bộ chuyến, đơn, khách cũ. Trang chính chỉ hiện chuyến đang mở và vài chuyến gần nhất; chuyến cũ nằm ở mục Lịch sử.
- **Ngoại lệ: xóa chuyến** (để dọn chuyến thử/chuyến rác, không khôi phục được). Nút ở cuối tab Lãi lỗ. Xóa chuyến xóa luôn đơn, món, chi phí và ảnh món của chuyến. Chuyến có đơn phải gõ đúng tên chuyến để xác nhận (kiểm tra ở server). Chuyến đã đóng mà có đơn hoặc chi phí thì phải mở lại trước khi xóa; chuyến đóng nhưng trống xóa được ngay. Đây là cách duy nhất để bỏ dữ liệu, nên dùng cẩn thận với chuyến đã có khách thật.
  **Đường dẫn**

- Trang đặt hàng của chuyến: `/chuyen/<slug>`; slug có đuôi ngẫu nhiên ngắn (ví dụ `hue-thang-12-k3x9`).
- `/` chuyển sang chuyến đang mở; nếu có nhiều chuyến mở thì hiện danh sách; không có thì hiện "Chưa có chuyến nào đang mở".
- Trang đơn: `/don/<token>`. Sửa đơn của khách: `/don/<token>/sua`. Xác nhận sau khi đặt: `/dat-xong/<token>`. Tra cứu: `/tra-cuu`. Admin: `/quan-ly` (xem mục 8), đăng nhập ở `/quan-ly/dang-nhap`, lịch sử chuyến `/quan-ly/lich-su`, tạo chuyến `/quan-ly/chuyen/moi`, một chuyến `/quan-ly/chuyen/<id>` (sửa ở `/sua`; menu ở `/menu`), cấu hình shop `/quan-ly/cau-hinh`. "Mở chuyến" vào danh sách đơn `/quan-ly/chuyen/<id>/don` (chi tiết đơn `/don/<orderId>`, thêm đơn thủ công `/don/moi`); cần mua `/quan-ly/chuyen/<id>/can-mua`, danh sách giao `/quan-ly/chuyen/<id>/giao`; lãi lỗ và chi phí `/quan-ly/chuyen/<id>/lai-lo` (thêm chi phí `/chi-phi/moi`, sửa `/chi-phi/<id>/sua`). Sao chép chuyến: `/quan-ly/chuyen/moi?sao-chep=<id>`.

## 7. Mô hình dữ liệu

| Bảng                       | Các cột chính                                                                                                                                                                                                                                                                                        |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **trips**                  | id, tên, slug (duy nhất), ngày đi, hạn chốt đơn (`closes_at`), ngày giao, trạng thái (`draft` / `open` / `closed`), ghi chú                                                                                                                                                                          |
| **items** (món của chuyến) | id, trip_id, tên, tên ngắn (`short_name`, tùy chọn), mô tả, giá bán, đơn vị, ảnh, giá vốn dự kiến, đang bán hay không, thứ tự hiển thị (`sort_order`), đã mua hay chưa (`purchased`)                                                                                                                 |
| **orders**                 | id, trip_id, token (bí mật, duy nhất), mã đơn (code, ngắn, duy nhất, ví dụ HUE-0142), tên khách, SĐT, số phòng (text), ghi chú, trạng thái đơn, số tiền đã trả (`amount_paid`), nguồn (web / thủ công), thời gian tạo/sửa. **Không lưu trạng thái thanh toán**, suy ra từ `amount_paid` và tổng tiền |
| **order_items**            | id, order_id, item_id, số lượng, giá tại thời điểm đặt (lưu riêng để đổi giá sau không làm sai đơn cũ)                                                                                                                                                                                               |
| **expenses**               | id, trip_id, loại (mua hàng, vận chuyển, đá lạnh, thùng xốp, xăng, khác), số tiền, ghi chú                                                                                                                                                                                                           |
| **admins**                 | user_id (tài khoản được phép làm admin)                                                                                                                                                                                                                                                              |
| **shop_settings**          | tên shop (Món Huế Avenue), tên liên hệ, SĐT liên hệ, link Zalo, ảnh QR thanh toán, tên ngân hàng, số tài khoản, tên chủ tài khoản                                                                                                                                                                    |
| **customers** (về sau)     | gộp theo SĐT để làm danh bạ khách                                                                                                                                                                                                                                                                    |

Quy ước: tên bảng, cột, biến bằng tiếng Anh; comment và giao diện bằng tiếng Việt.

## 8. Công nghệ và triển khai

- Next.js + TypeScript (React), Supabase (database, đăng nhập admin, lưu ảnh món).
- Mobile-first, giao diện tiếng Việt, đơn giản, chữ to dễ bấm. Trên máy tính: giữ khổ điện thoại, căn giữa, rộng tối đa khoảng 480 px.
- Chủ dự án biết Java và PHP sơ sơ: code cần dễ đọc, có comment ngắn, giải thích theo từng bước.
- Chỉ admin cần đăng nhập. Khách đặt không cần tài khoản.
- **Giao diện:** Tailwind CSS với bảng màu mục 12; font Inter có subset `vietnamese`; tiền định dạng `vi-VN` (ví dụ `330.000đ`).
- **Múi giờ:** lưu `timestamptz`; so sánh hạn chốt và hiển thị theo `Asia/Ho_Chi_Minh` (Vercel chạy giờ UTC, quên là lệch 7 tiếng).
- **Truy cập dữ liệu:** bật RLS, **không** mở quyền `anon` cho `orders`/`order_items`. Mọi thao tác của khách (đặt, xem, sửa, hủy, tra cứu) đi qua server (Server Actions / Route Handlers) dùng service key, kiểm tra token, hạn chốt và điều kiện sửa ở đó. Service key không bao giờ đưa xuống trình duyệt.
- **Bảo mật:**
  - Tắt đăng ký công khai trong Supabase (Authentication, tắt "Allow new users to sign up"); chủ dự án tạo tài khoản admin bằng tay.
  - Quyền admin kiểm tra qua bảng `admins` ở mọi trang `/quan-ly` và mọi thao tác sửa dữ liệu, không chỉ dựa vào việc "đã đăng nhập".
  - Đặt đường dẫn admin kín đáo (`/quan-ly`), không đặt link ở trang khách; bật giới hạn số lần đăng nhập sai của Supabase; dùng mật khẩu dài, không trùng chỗ khác.
- **Database:** cấu trúc bảng và hàm SQL nằm trong các file `supabase/migrations/` (đánh số 0001, 0002...), dán thủ công vào SQL Editor của Supabase; dữ liệu giả để test ở `supabase/seed.sql`.
- **Supabase:** tách project dev và prod. Gói miễn phí có thể bị tạm dừng khi lâu không hoạt động và ít sao lưu; trước khi nhận đơn thật kiểm tra gói hiện hành.
- **Hosting:** gói miễn phí của Vercel (Hobby) chỉ cho phép dùng cá nhân, phi thương mại. Giai đoạn test dùng Hobby với dữ liệu giả, chưa nhận đơn thật. Trước khi nhận đơn thật phải chuyển sang nền tảng/gói cho phép thương mại (cần kiểm tra điều khoản Cloudflare Pages, Netlify... hoặc dùng Vercel Pro). Dữ liệu khách thật chỉ nằm ở Supabase.
- Thanh toán ban đầu: thu sau khi nhận hàng, khách quét ảnh QR tĩnh để chuyển khoản hoặc trả tiền mặt; admin tự đánh dấu đã trả. Chưa tích hợp cổng thanh toán hay đối soát tự động. Ảnh QR upload vào Supabase Storage, thông tin thanh toán lưu ở `shop_settings`, không ghi cứng trong code.
- Tên miền (mua sau, khi sắp chạy thật): ưu tiên .com, tên ngắn, không dấu.

## 9. Thứ tự làm việc

1. Hoàn thiện đặc tả này (Projects). **Xong.**
2. Dựng giao diện mobile các màn hình chính (Design), cho vợ thử. **Giao diện khách (mục 12) và admin (mục 13) đã duyệt.**
3. Chuyển giao sang Claude Code: chép `dac-ta.md` và các PDF vào thư mục `docs/` của repo, thêm `CLAUDE.md` tóm tắt quy tắc; dựng khung Next.js + Supabase.
4. Làm lần lượt: SQL tạo bảng + RLS + dữ liệu mẫu, trang đặt hàng, trang đơn, đăng nhập admin, quản lý chuyến/menu, bảng tổng hợp, thanh toán, đóng chuyến và lãi lỗ, sao chép chuyến.
5. Test bằng dữ liệu giả, rồi chạy thật cho một chuyến nhỏ.

## 10. Còn để ngỏ

Không chặn việc code. Chỉ hosting chặn việc nhận đơn thật.

- Số món và số khách trung bình mỗi chuyến.
- Quy định hoàn tiền khi hủy (mặc định thu sau khi giao nên ít khi phát sinh; cọc nếu có là do admin ghi tay).
- Quy định ghi hạn dùng, cách bảo quản đồ ăn trên trang menu.
- Chọn hosting thương mại cuối cùng.

## 11. Nhật ký quyết định

| Ngày       | Quyết định                                                                                                                                                                             |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01/12/2026 | Tên shop: **Món Huế Avenue**.                                                                                                                                                          |
| 01/12/2026 | Tắt đăng ký công khai; chủ dự án tạo tài khoản admin bằng tay; quyền admin kiểm tra qua bảng `admins`.                                                                                 |
| 01/12/2026 | Form khách: tên, SĐT, số phòng (ô nhập text, không dropdown), ghi chú. Bỏ ô địa chỉ.                                                                                                   |
| 01/12/2026 | Bỏ tên "chị Lan" ghi cứng; tên, SĐT, link Zalo liên hệ lấy từ bảng `shop_settings`.                                                                                                    |
| 01/12/2026 | Phong cách giao diện: tươi sáng, hiện đại, nền trắng + xanh lá.                                                                                                                        |
| 01/12/2026 | Không làm trang chọn "đặt mới / sửa đơn"; trang đầu là menu đặt hàng, có dòng "Đã đặt rồi? Xem hoặc sửa đơn" dẫn tới màn hình tra cứu.                                                 |
| 01/12/2026 | Thêm cột mã đơn ngắn (`code`) vào bảng `orders`; tra cứu bằng SĐT + mã đơn.                                                                                                            |
| 01/12/2026 | Giao diện phía khách (6 màn hình) đã duyệt.                                                                                                                                            |
| 01/12/2026 | Giao diện admin (10 màn hình) đã duyệt; thiết kế cho điện thoại (khổ 390 px), cùng phong cách với phía khách.                                                                          |
| 01/12/2026 | Màn hình Cần mua có ô tick đã mua; màn hình Giao sắp theo số phòng, hiện số tiền cần thu và có ô tick đã giao.                                                                         |
| 01/12/2026 | Lãi từng món tính theo giá vốn dự kiến, chi phí chung chỉ trừ ở tổng; đơn đã hủy không tính vào doanh thu, cần mua, giao.                                                              |
| 01/12/2026 | Chỉ giao trong một tòa/khu; số phòng bắt buộc; không ghi tên tòa trên trang đặt hàng.                                                                                                  |
| 01/12/2026 | **Không** giới hạn tra cứu sai, không chống bot, không dòng đồng ý dữ liệu cá nhân, không có chức năng ẩn danh/xóa khách ở bản đầu (đưa vào mục 5).                                    |
| 01/12/2026 | **Không che** SĐT và số phòng trên trang đơn và trang xác nhận (thay thế phần che trong bản thiết kế màn khách 4, 5).                                                                  |
| 01/12/2026 | Không giới hạn tồn kho: shop chốt đơn rồi mới mua theo số khách đặt.                                                                                                                   |
| 01/12/2026 | Số lượng là số nguyên; hàng bán theo cân chia thành gói.                                                                                                                               |
| 01/12/2026 | Mã đơn đánh số liên tục toàn hệ thống, 4 chữ số, tự dài ra khi quá 9999.                                                                                                               |
| 01/12/2026 | Lời cảm ơn ở màn xác nhận dùng "bạn" thay vì "chị".                                                                                                                                    |
| 01/12/2026 | Admin sửa đơn của chuyến đã đóng phải bấm Mở lại chuyến trước.                                                                                                                         |
| 01/12/2026 | Chuyến lưu 3 trạng thái (nháp / mở / đã đóng); "đã chốt" suy ra từ hạn chốt.                                                                                                           |
| 01/12/2026 | Thanh toán chỉ lưu `amount_paid`; trạng thái chưa trả / đã cọc / đã trả đủ suy ra từ số tiền.                                                                                          |
| 01/12/2026 | Tick Cần mua chỉ là checklist; có nút đổi trạng thái đơn hàng loạt; tick Đã giao hỏi thêm đã thu đủ tiền chưa.                                                                         |
| 01/12/2026 | Khách sửa/hủy chỉ khi: còn hạn, đơn ở "đã nhận", chưa có tiền trả; không đổi SĐT.                                                                                                      |
| 01/12/2026 | Đơn hủy vẫn hiện ở admin (nhãn + bộ lọc), khách thấy trạng thái "Đã hủy".                                                                                                              |
| 01/12/2026 | Màn Cần mua hiện tên đầy đủ; món có `short_name` tùy chọn cho màn Giao.                                                                                                                |
| 01/12/2026 | Link chuyến `/chuyen/<slug>`; `/` chuyển sang chuyến đang mở.                                                                                                                          |
| 01/12/2026 | Khách mọi thao tác đi qua server dùng service key, RLS không mở `anon`; múi giờ `Asia/Ho_Chi_Minh`; Tailwind.                                                                          |
| 01/12/2026 | Thanh toán: thu sau khi nhận hàng, khách chuyển khoản hoặc tiền mặt; trang đơn hiện khối thanh toán + ảnh QR tĩnh khi hàng sẵn sàng giao; thông tin thanh toán lấy từ `shop_settings`. |
| 01/12/2026 | QR động VietQR và đối soát tự động để làm sau; nếu làm QR động thì tạo bằng thư viện trong code, không dùng dịch vụ bên thứ ba.                                                        |
| 01/12/2026 | Chốt hoàn tất đặc tả, chuyển sang Claude Code để code.                                                                                                                                 |
| 02/12/2026 | SĐT lưu chỉ gồm chữ số (`+84912...` đổi thành `0912...`). Tra cứu chấp nhận mã đơn rút gọn (`142` hoặc `hue-142` tương đương `HUE-0142`).                                              |
| 02/12/2026 | Mỗi món tối đa 99 trong một đơn, chỉ để chặn gõ nhầm, không phải giới hạn tồn kho.                                                                                                     |
| 02/12/2026 | Khách sửa đơn: món cũ giữ giá lúc đặt, món thêm mới lấy giá hiện tại. Món đã đặt nhưng bị tắt bán vẫn giữ hoặc bỏ được, không thêm mới được. Đơn phải còn ít nhất 1 món (muốn bỏ hết thì hủy đơn). Việc sửa chạy trong một giao dịch, khóa dòng đơn và kiểm tra lại điều kiện sửa ngay trong database (hàm `update_order_by_customer`). |
| 02/12/2026 | Màn xác nhận sau khi đặt nằm ở `/dat-xong/<token>`; sửa đơn ở `/don/<token>/sua`.                                                                                                      |
| 02/12/2026 | Đăng nhập admin sai email hay sai mật khẩu đều báo chung một câu. Đúng mật khẩu nhưng không có trong bảng `admins` thì bị từ chối và đăng xuất ngay.                                   |
| 02/12/2026 | Hạn chốt phải ở tương lai khi bấm "Tạo chuyến" hoặc "Mở đặt hàng"; "Lưu nháp" thì không bắt buộc. |
| 02/12/2026 | Chuyến `open` nhưng quá hạn chốt hiện nhãn "Đã chốt đơn" (suy ra từ hạn chốt, không lưu). |
| 02/12/2026 | Chuyến nháp có nút "Lưu và mở đặt hàng" ở màn sửa chuyến. |
| 02/12/2026 | Sao chép menu khi tạo chuyến chép món, giá, đơn vị, ảnh, giá vốn, thứ tự nhưng không chép tick "đã mua". |
| 02/12/2026 | Chuyến đã đóng không sửa được (kể cả menu) cho đến khi có "Mở lại chuyến". |
| 02/12/2026 | Menu: không có chức năng xóa món, chỉ bật/tắt bán (món đã có đơn thì database cũng không cho xóa); món mới tự xuống cuối menu. Đổi giá món chỉ áp dụng cho đơn đặt sau. |
| 02/12/2026 | Ảnh món và ảnh QR: chỉ nhận JPG, PNG, WebP, tối đa 2 MB; trình duyệt tự thu nhỏ trước khi tải lên. Link Zalo chỉ nhận http/https. |
| 02/12/2026 | "Mở chuyến" ở danh sách chuyến vào thẳng màn Danh sách đơn của chuyến. |
| 02/12/2026 | Danh sách đơn của admin: lọc theo thanh toán (chưa trả / đã cọc / đã trả đủ) không gồm đơn hủy; đơn hủy có bộ lọc riêng; "Tất cả" gồm cả đơn hủy. |
| 02/12/2026 | Đổi trạng thái hàng loạt áp dụng cho các đơn không hủy của chuyến, có hộp xác nhận; không có hủy hàng loạt (hủy làm từng đơn). |
| 02/12/2026 | Admin sửa được tên, SĐT, số phòng, ghi chú, trạng thái, số tiền đã trả và món của đơn; món cũ giữ giá lúc đặt, món thêm mới lấy giá hiện tại. Việc sửa chạy trong một giao dịch (hàm `update_order_by_admin`); chuyến đã đóng thì khóa. |
| 02/12/2026 | Màn Cần mua hiện tên đầy đủ của khách; ô tick "đã mua" chỉ là checklist theo món, không đổi trạng thái đơn. Món không ai đặt và đơn hủy không xuất hiện. |
| 02/12/2026 | Màn Giao sắp theo số phòng kiểu tự nhiên (A2 trước A10), dùng tên ngắn của món nếu có. "Cần thu khi giao" = tổng số tiền còn thiếu của mọi đơn không hủy (kể cả đơn đã giao mà chưa trả đủ). |
| 02/12/2026 | Tick "Đã giao": đơn thành "đã giao"; nếu còn thiếu tiền thì hỏi "Đã thu đủ tiền chưa?" (chọn đã thu đủ thì số tiền đã trả = tổng đơn). Bỏ tick thì đơn về "sẵn sàng giao". |
| 02/12/2026 | Chuyến đã đóng: các màn Cần mua và Giao chỉ để xem (khóa tick) cho đến khi mở lại chuyến. |
| 02/12/2026 | Lãi tổng = doanh thu − tổng chi phí thật (đã gồm khoản "mua hàng" thật); biên lãi = lãi / doanh thu (chưa có doanh thu thì không hiện biên lãi). Lãi từng món tính theo vốn dự kiến; chi phí chung (mọi khoản không phải "mua hàng") chỉ trừ ở tổng. Lãi âm hiển thị là "Lỗ". |
| 02/12/2026 | Chi phí: số tiền là số nguyên đồng lớn hơn 0 (tối đa 100 triệu); có thêm, sửa, xóa; khóa khi chuyến đã đóng. |
| 02/12/2026 | Chỉ đóng được chuyến đang mở (không đóng chuyến nháp). Khi đóng, nếu còn đơn chưa giao hoặc chưa thu đủ thì hiện cảnh báo nhưng vẫn cho đóng. Mở lại chuyến đưa chuyến về `open`; "đã chốt" vẫn suy ra từ hạn chốt. |
| 02/12/2026 | Nút "Sao chép chuyến" có ở thẻ chuyến đã đóng (danh sách chuyến và lịch sử): mở form tạo chuyến với tên và ghi chú điền sẵn, chọn sẵn sao chép menu, các ngày để trống để điền ngày mới. |
| 02/12/2026 | Link khách sai (đơn, chuyến, xác nhận) hiện trang "Không tìm thấy trang này" bằng tiếng Việt, có nút Tra cứu đơn và dòng liên hệ lấy từ `shop_settings`. |
| 02/12/2026 | Thêm chức năng **xóa chuyến** để dọn chuyến rác (ngoại lệ của quy tắc giữ toàn bộ dữ liệu): xóa kèm đơn, món, chi phí, ảnh; chuyến có đơn phải gõ đúng tên chuyến để xác nhận; chuyến đã đóng có đơn hoặc chi phí phải mở lại trước; chuyến đóng trống xóa được ngay. |
| 02/12/2026 | Ảnh món dùng chung giữa các chuyến được sao chép (Sao chép chuyến chép link ảnh): file ảnh chỉ bị xóa khỏi Storage khi không còn món nào dùng. |
| 02/12/2026 | Giao diện: đầu trang dính ở trên cùng, bấm vào tên shop về trang chủ (khách `/`, quản lý `/quan-ly`), có nút Quay lại; màn giỏ hàng có bước lịch sử riêng để Back chỉ về menu, giỏ không mất. |
| 02/12/2026 | Thanh toán giữ nguyên bản đầu (thu sau khi nhận hàng, khách chuyển khoản hoặc tiền mặt, admin tự đánh dấu đã trả); phần cải tiến thanh toán (QR động, đối soát tự động...) để làm sau, theo mục 5. |
| 02/12/2026 | Mỗi SĐT chỉ có một đơn (chưa hủy) trong một chuyến; đơn đã hủy không tính, khác chuyến thì được. Có chỉ mục duy nhất một phần ở database (`0004_one_order_per_phone.sql`) làm chốt chặn cuối. |
| 02/12/2026 | Lời nhắn cho khách khi đặt trùng SĐT không nói mã đơn cũ (tránh lộ thông tin); lời nhắn cho admin có mã đơn. Admin không khôi phục được đơn đã hủy khi SĐT đã có đơn khác, nhưng vẫn hủy đơn bình thường. |

## 12. Giao diện phía khách (đã duyệt)

Bản thiết kế: canvas "Món Huế Avenue – Giao diện khách đặt hàng" (https://claude.ai/artifact/BwFN2UdnX4j3dELQmBjETn). Dữ liệu trong bản thiết kế (món, giá, ngày, tên khách) chỉ là số liệu mẫu.

| #   | Màn hình                     | Nội dung chính                                                                                                                                                                               |
| --- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Trang đặt hàng               | Thông tin chuyến (chốt đơn, ngày giao, còn mấy ngày), dòng "Đã đặt rồi? Xem hoặc sửa đơn", menu (ô ảnh, tên, mô tả, giá, đơn vị, nút +/−), thanh giỏ hàng cố định ở dưới                     |
| 2   | Giỏ hàng + thông tin khách   | Danh sách món và tổng tiền; form tên, SĐT, số phòng (text, bắt buộc), ghi chú (không bắt buộc); dòng "Thanh toán sau khi nhận hàng, bạn có thể chuyển khoản hoặc trả tiền mặt"; nút Đặt hàng |
| 3   | Xác nhận đơn                 | Đặt thành công, mã đơn, tóm tắt đơn, dòng "Bạn thanh toán sau khi nhận hàng; mã QR sẽ hiện ở trang đơn khi hàng sẵn sàng giao", nút Xem đơn của tôi, nút Sao chép link đơn                   |
| 4   | Trang đơn (còn sửa được)     | Trạng thái đơn (5 bước), danh sách món, thông tin nhận hàng (**hiện đầy đủ SĐT và số phòng**), thanh toán, khối QR chuyển khoản (theo điều kiện ở mục 6), nút Sửa đơn / Hủy đơn              |
| 5   | Trang đơn (đã chốt, chỉ đọc) | Như màn 4 nhưng ẩn nút sửa/hủy; hiện "Đơn đã chốt, cần thay đổi vui lòng liên hệ {tên liên hệ}" kèm nút Gọi, Nhắn Zalo (lấy từ `shop_settings`); có khối QR chuyển khoản nếu đủ điều kiện    |
| 6   | Tra cứu đơn                  | Ô SĐT, ô mã đơn, nút Xem đơn; khung "Không tìm thấy đơn?" **chỉ hiện sau khi tra cứu sai**                                                                                                   |

Luồng: 1 → 2 → 3 → 4. Từ 1 bấm "Đã đặt rồi? Xem hoặc sửa đơn" → 6 → 4 (sửa được) hoặc 5 (chỉ đọc).

**Màn hình bổ sung (chưa có thiết kế, dựng theo đúng phong cách, không cần duyệt lại từng màn):**

- Sửa đơn: dùng lại màn 1-2 ở chế độ sửa.
- Đơn đã hủy (chỉ đọc, nhãn "Đã hủy").
- Trang đặt hàng khi quá hạn chốt, chuyến đã đóng ("Chuyến này đã đóng, hẹn chuyến sau nhé"), chuyến chưa mở.
- Lỗi tra cứu, link đơn sai.
  **Lưu ý khi code từ PDF:**

- Dòng "Tên, số điện thoại và link Zalo ở trên lấy từ cấu hình shop..." ở màn 5 là ghi chú thiết kế, **không hiển thị**.
- Màn 4, 5 trong PDF che SĐT/số phòng; theo quyết định 01/12/2026 thì hiện đầy đủ.
- Lời cảm ơn ở màn 3 dùng "bạn" thay vì "chị".
- Màn 2 và 3 trong PDF ghi "shop sẽ nhắn số tài khoản sau khi chốt đơn"; theo quyết định 01/12/2026 thay bằng dòng thanh toán sau khi nhận hàng ở bảng trên.
- Khối QR chưa có trong PDF, dựng theo phong cách mục 12 (khung xanh nhạt, số tiền và mã đơn in to, nút sao chép).
- Placeholder `mm/dd/yyyy` là mặc định của trình duyệt.
  **Phong cách:**

- Font Inter; khổ rộng 390 px (mobile-first); nút bấm cao tối thiểu 44 px, nút chính 52–54 px; bo góc 12–16 px.
- Màu: nền `#FFFFFF`; xanh chính `#1F7A4D`; nền xanh nhạt `#EEF6F0`; viền `#DDE7E0`; chữ `#14231B`; chữ phụ `#52625A`; hạn chót/chưa trả `#9A3F0B`; khung liên hệ `#FFF4E8`; nút hủy `#A12A1F`.
- Ô ảnh món 88×88 px; ảnh thật upload qua Supabase.
  Giao diện admin xem mục 13.

## 13. Giao diện admin (đã duyệt)

Bản thiết kế: canvas "Món Huế Avenue – Giao diện admin" (https://claude.ai/artifact/KuvR41zHTQBWzPsxpEPoK1). Dữ liệu trong bản thiết kế (khách, món, giá, vốn, chi phí) chỉ là số liệu mẫu. Cùng phong cách, màu, font với mục 12; thiết kế cho điện thoại (khổ 390 px).

| #   | Màn hình                     | Nội dung chính                                                                                                                                                                                   |
| --- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Đăng nhập                    | Email, mật khẩu, nút Đăng nhập; không có đăng ký; ghi chú trang chỉ dành cho chủ shop                                                                                                            |
| 2   | Danh sách chuyến             | Nút Tạo chuyến mới, chuyến đang mở (số đơn, doanh thu, còn mấy ngày, nút Mở chuyến), chuyến gần đây (đã đóng, lãi, nút Xem, Sao chép chuyến), Xem tất cả lịch sử, nút vào Cấu hình               |
| 3   | Tạo chuyến mới               | Tên chuyến, ngày đi, hạn chốt, ngày giao, chọn sao chép menu từ chuyến trước, ghi chú; nút Lưu nháp, Tạo chuyến                                                                                  |
| 4   | Cấu hình shop                | Tên shop, tên liên hệ, SĐT liên hệ, link Zalo; **thêm:** ảnh QR (upload), tên ngân hàng, số tài khoản, tên chủ tài khoản; nút Đăng xuất, Lưu cấu hình                                            |
| 5   | Danh sách đơn                | Tóm tắt (đơn, doanh thu, đã thu), nút Thêm đơn thủ công, Sao chép link gửi khách, lọc theo thanh toán (tất cả, chưa trả, đã cọc, đã trả đủ) và bộ lọc đơn hủy, danh sách đơn kèm nhãn trạng thái |
| 6   | Chi tiết đơn (admin sửa)     | Thông tin khách (SĐT đầy đủ), nguồn đơn (web hoặc thủ công), đổi trạng thái đơn, trạng thái thanh toán và số tiền đã trả, món trong đơn (sửa được), Hủy đơn, Lưu thay đổi                        |
| 7   | Menu của chuyến              | Món, giá bán, đơn vị, giá vốn dự kiến, công tắc bật/tắt bán, nút Thêm món                                                                                                                        |
| 8   | Cần mua                      | Cộng dồn theo món (ai đặt bao nhiêu), ô tick đã mua, vốn dự kiến từng món, tổng vốn dự kiến                                                                                                      |
| 9   | Danh sách giao               | Tổng cần thu khi giao; mỗi khách: số phòng, tên, món, nhãn thanh toán, số tiền cần thu, SĐT bấm gọi được, ô tick đã giao; sắp theo số phòng                                                      |
| 10  | Chi phí, lãi lỗ, đóng chuyến | Doanh thu, chi phí, lãi, biên lãi; danh sách chi phí và nút Thêm chi phí; lãi từng món; khung Đóng chuyến                                                                                        |

Màn hình 5, 7, 8, 9, 10 dùng chung thanh chuyển mục ở dưới: Đơn, Menu, Cần mua, Giao, Lãi lỗ. Màn hình 6 mở từ một đơn ở màn hình 5.

Luồng: 1 → 2 → (Mở chuyến) 5 → 6; từ 2 vào 3 để tạo chuyến, vào 4 để cấu hình.

**Màn hình bổ sung (chưa có thiết kế, dựng theo đúng phong cách, không cần duyệt lại từng màn):**

- Sửa món trong đơn, thêm đơn thủ công.
- Thêm/sửa món (kèm upload ảnh), thêm chi phí, sửa chuyến.
- Lịch sử chuyến, nút Mở lại chuyến.
- Đổi trạng thái đơn hàng loạt.
- Hộp xác nhận (hủy đơn, đóng chuyến).
  **Lưu ý khi code từ PDF:**

- Thanh cuộn ở dải lọc màn 5 là lỗi render, không làm.
- Ghi chú ở màn 6 "Admin sửa được đơn bất kỳ lúc nào, kể cả sau hạn chốt hoặc khi chuyến đã đóng" sửa thành: sửa được sau hạn chốt; chuyến đã đóng thì phải mở lại trước.
- Ba nút thanh toán ở màn 6 là phím tắt điền số tiền đã trả; trạng thái suy ra từ số tiền.
- Màn 9: tick "Đã giao" hỏi thêm đã thu đủ tiền chưa.
- Màn 4 trong PDF chưa có các trường thanh toán; thêm theo bảng trên.
  **Nhãn trạng thái:** chưa trả (nền cam nhạt), đã cọc (viền cam), đã trả đủ (nền xanh nhạt), trạng thái đơn và nguồn đơn (nền xám nhạt). Luôn có chữ, không chỉ dựa vào màu.

## 14. Ghi chú cho người code

- Làm từng bước nhỏ, mỗi bước chạy được rồi mới sang bước sau.
- Code dễ đọc, đặt tên rõ, comment tiếng Việt ngắn gọn; khi thêm khái niệm mới (Server Action, RLS, middleware...) giải thích ngắn bằng cách so sánh với Java/PHP.
- Mọi quy tắc khóa/quyền kiểm tra ở server; giao diện chỉ ẩn nút cho gọn.
- Giao diện phải khớp mục 12, 13 và bản PDF; nếu đặc tả và PDF mâu thuẫn thì hỏi chủ dự án (trừ các điểm đã ghi lưu ý ở trên).
- Số liệu trong bản thiết kế chỉ là dữ liệu mẫu, dùng làm seed cho database test.
