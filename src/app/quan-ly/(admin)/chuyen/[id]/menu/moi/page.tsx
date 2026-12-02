import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ShopHeader } from "@/components/shop-header";
import { getTripById } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { getShopSettings } from "@/lib/shop";
import { ItemForm } from "../item-form";

// Thêm món vào menu của chuyến (màn bổ sung)
export default async function NewItemPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const trip = await getTripById(id);
  if (!trip) notFound();
  if (trip.status === "closed") redirect(`/quan-ly/chuyen/${trip.id}/menu`);

  const shop = await getShopSettings();
  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-4 px-4">
        <Link href={`/quan-ly/chuyen/${trip.id}/menu`} className="inline-flex min-h-[44px] items-center font-medium text-primary">
          ← Menu
        </Link>
        <h1 className="text-xl font-bold">Thêm món</h1>
        <ItemForm tripId={trip.id} />
      </div>
    </main>
  );
}
