import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ShopHeader } from "@/components/shop-header";
import { getTripById } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { getShopSettings } from "@/lib/shop";
import { ExpenseForm } from "../../expense-form";

// Thêm một khoản chi phí (màn bổ sung)
export default async function NewExpensePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const trip = await getTripById(id);
  if (!trip) notFound();
  if (trip.status === "closed") redirect(`/quan-ly/chuyen/${trip.id}/lai-lo`);

  const shop = await getShopSettings();
  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-4 px-4">
        <Link href={`/quan-ly/chuyen/${trip.id}/lai-lo`} className="inline-flex min-h-[44px] items-center font-medium text-primary">
          ← Lãi lỗ
        </Link>
        <h1 className="text-xl font-bold">Thêm chi phí</h1>
        <ExpenseForm tripId={trip.id} />
      </div>
    </main>
  );
}
