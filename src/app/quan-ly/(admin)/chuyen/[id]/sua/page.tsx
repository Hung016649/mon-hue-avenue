import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ShopHeader } from "@/components/shop-header";
import { getTripById } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { toVnInputValue } from "@/lib/format";
import { getShopSettings } from "@/lib/shop";
import { TripForm } from "../../trip-form";

// Sửa chuyến (màn bổ sung, dựng theo màn 3)
export default async function EditTripPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const trip = await getTripById(id);
  if (!trip) notFound();
  // Chuyến đã đóng thì không sửa (phải mở lại trước), đưa về trang chuyến
  if (trip.status === "closed") redirect(`/quan-ly/chuyen/${trip.id}`);

  const shop = await getShopSettings();
  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-4 px-4">
        <Link href={`/quan-ly/chuyen/${trip.id}`} className="inline-flex min-h-[44px] items-center font-medium text-primary">
          ← Không sửa nữa
        </Link>
        <h1 className="text-xl font-bold">Sửa chuyến</h1>
        <TripForm
          edit={{ id: trip.id, status: trip.status as "draft" | "open" }}
          initial={{
            name: trip.name,
            depart_date: trip.depart_date ?? "",
            closes_at: toVnInputValue(trip.closes_at),
            delivery_date: trip.delivery_date ?? "",
            note: trip.note ?? "",
          }}
        />
      </div>
    </main>
  );
}
