import { redirect } from "next/navigation";
import { NotFoundContent } from "@/components/not-found-content";
import { canCustomerModify, getOrderByToken } from "@/lib/orders";
import { getShopSettings } from "@/lib/shop";
import { getActiveItems } from "@/lib/trips";
import { OrderForm } from "@/app/chuyen/[slug]/order-form";

export const dynamic = "force-dynamic";

// Sửa đơn = dùng lại màn menu + giỏ hàng ở chế độ sửa, điền sẵn dữ liệu đơn hiện tại
export default async function EditOrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const order = await getOrderByToken(token);
  if (!order) return <NotFoundContent />;

  // Hết quyền sửa (quá hạn, đã mua, đã có tiền...) thì quay về trang đơn chỉ đọc
  if (!canCustomerModify(order)) redirect(`/don/${token}`);

  const shop = await getShopSettings();
  const activeItems = await getActiveItems(order.trip_id);

  // Món đã đặt giữ giá cũ; món thêm mới lấy giá hiện tại.
  // Món đã đặt nhưng giờ tắt bán vẫn hiện (để khách giữ hoặc bỏ), món tắt bán khác thì không hiện.
  const priceInOrder = new Map(order.lines.map((l) => [l.item_id, l.unit_price]));
  const menu = activeItems.map((i) => ({
    id: i.id,
    name: i.name,
    description: i.description,
    price: priceInOrder.get(i.id) ?? i.price,
    unit: i.unit,
    imageUrl: i.image_url,
  }));
  for (const l of order.lines) {
    if (!menu.some((m) => m.id === l.item_id)) {
      menu.push({ id: l.item_id, name: l.name, description: null, price: l.unit_price, unit: l.unit, imageUrl: null });
    }
  }

  return (
    <OrderForm
      shopName={shop.shop_name}
      trip={{
        slug: "",
        name: order.trip.name,
        closesAt: order.trip.closes_at,
        deliveryDate: order.trip.delivery_date,
      }}
      items={menu}
      edit={{
        token: order.token,
        code: order.code,
        phone: order.phone,
        initialCart: Object.fromEntries(order.lines.map((l) => [l.item_id, l.quantity])),
        initialForm: { name: order.customer_name, room: order.room, note: order.note ?? "" },
      }}
    />
  );
}
