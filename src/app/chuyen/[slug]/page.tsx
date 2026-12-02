import Link from "next/link";
import { NotFoundContent } from "@/components/not-found-content";
import { ShopHeader } from "@/components/shop-header";
import { getShopSettings } from "@/lib/shop";
import { getActiveItems, getTripBySlug, isTripOrderable } from "@/lib/trips";
import { OrderForm } from "./order-form";

export const dynamic = "force-dynamic";

// Trang đặt hàng của một chuyến: /chuyen/<slug>. Đây là Server Component:
// chạy trên server, đọc database trực tiếp (giống PHP render HTML), rồi giao phần tương tác cho OrderForm.
export default async function TripPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip) return <NotFoundContent />;

  const shop = await getShopSettings();

  // Các trạng thái khách chỉ đọc: nháp, đã đóng, quá hạn chốt
  let message: string | null = null;
  if (trip.status === "draft") message = "Chuyến này chưa mở đặt hàng, bạn quay lại sau nhé.";
  else if (trip.status === "closed") message = "Chuyến này đã đóng, hẹn chuyến sau nhé.";
  else if (!isTripOrderable(trip)) message = "Chuyến này đã hết hạn chốt đơn, hẹn chuyến sau nhé.";

  if (message) {
    return (
      <main className="pb-8">
        <ShopHeader shopName={shop.shop_name} subtitle="Đồ Huế xách tay về Sài Gòn" />
        <p className="mx-4 rounded-2xl bg-primary-soft p-4 text-ink">{message}</p>
        {trip.status !== "draft" && (
          <p className="mx-4 mt-4">
            <Link href="/tra-cuu" className="inline-flex min-h-[44px] items-center font-medium text-primary underline">
              Đã đặt rồi? Xem đơn của bạn
            </Link>
          </p>
        )}
      </main>
    );
  }

  const items = await getActiveItems(trip.id);

  return (
    <OrderForm
      shopName={shop.shop_name}
      trip={{
        slug: trip.slug,
        name: trip.name,
        closesAt: trip.closes_at,
        deliveryDate: trip.delivery_date,
      }}
      items={items.map((i) => ({
        id: i.id,
        name: i.name,
        description: i.description,
        price: i.price,
        unit: i.unit,
        imageUrl: i.image_url,
      }))}
    />
  );
}
