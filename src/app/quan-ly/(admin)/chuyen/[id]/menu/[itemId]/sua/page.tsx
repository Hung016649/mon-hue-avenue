import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ShopHeader } from "@/components/shop-header";
import { getTripById, getTripItem } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { getShopSettings } from "@/lib/shop";
import { ItemForm } from "../../item-form";

// Sửa món (giá, ảnh, mô tả...)
export default async function EditItemPage({ params }: { params: Promise<{ id: string; itemId: string }> }) {
  await requireAdmin();
  const { id, itemId } = await params;
  const trip = await getTripById(id);
  if (!trip) notFound();
  const item = await getTripItem(trip.id, itemId);
  if (!item) notFound();
  if (trip.status === "closed") redirect(`/quan-ly/chuyen/${trip.id}/menu`);

  const shop = await getShopSettings();
  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-4 px-4">
        <Link href={`/quan-ly/chuyen/${trip.id}/menu`} className="inline-flex min-h-[44px] items-center font-medium text-primary">
          ← Không sửa nữa
        </Link>
        <h1 className="text-xl font-bold">Sửa món</h1>
        <ItemForm
          tripId={trip.id}
          edit={{ itemId: item.id, imageUrl: item.image_url }}
          initial={{
            name: item.name,
            short_name: item.short_name ?? "",
            description: item.description ?? "",
            price: String(item.price),
            unit: item.unit,
            cost_price: item.cost_price ? String(item.cost_price) : "",
            is_active: item.is_active,
          }}
        />
      </div>
    </main>
  );
}
