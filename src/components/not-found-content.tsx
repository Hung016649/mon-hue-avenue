import Link from "next/link";
import { getShopSettings } from "@/lib/shop";

// Nội dung "Không tìm thấy" cho khách: link đơn sai, link chuyến sai, đường dẫn gõ nhầm.
// Các trang khách render THẲNG component này (thay vì gọi notFound()) để chữ tiếng Việt có ngay trong HTML từ server.
// Tên liên hệ và Zalo lấy từ cấu hình shop (không ghi cứng); đọc lỗi thì chỉ bỏ phần liên hệ.
export async function NotFoundContent() {
  let contact: { name: string; zalo: string | null } | null = null;
  try {
    const shop = await getShopSettings();
    contact = { name: shop.contact_name || shop.shop_name, zalo: shop.zalo_url };
  } catch {
    contact = null;
  }

  return (
    <main className="px-4 pb-8 pt-10">
      <h1 className="text-xl font-bold">Không tìm thấy trang này</h1>
      <p className="mt-2 text-ink-muted">
        Link có thể bị sai hoặc đã thay đổi. Nếu bạn đã đặt hàng, hãy tra cứu lại đơn bằng số điện thoại và mã đơn (dạng
        HUE-0142).
      </p>

      <div className="mt-6 space-y-3">
        <Link
          href="/tra-cuu"
          className="flex min-h-[52px] items-center justify-center rounded-2xl bg-primary font-bold text-white"
        >
          Tra cứu đơn
        </Link>
        <Link
          href="/"
          className="flex min-h-[52px] items-center justify-center rounded-2xl border border-primary font-bold text-primary"
        >
          Về trang chính
        </Link>
      </div>

      {contact && (
        <p className="mt-6 rounded-2xl bg-contact-bg p-4 text-sm">
          Vẫn không được? Vui lòng liên hệ {contact.name}
          {contact.zalo ? (
            <>
              {" "}qua{" "}
              <a href={contact.zalo} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">
                Zalo
              </a>
            </>
          ) : null}
          .
        </p>
      )}
    </main>
  );
}
