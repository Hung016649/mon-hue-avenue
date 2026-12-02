import Link from "next/link";
import { ShopHeader } from "@/components/shop-header";
import { getTripById } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { getShopSettings } from "@/lib/shop";
import { createAdminClient } from "@/lib/supabase/admin";
import { TripForm } from "../trip-form";

// Màn admin 3: tạo chuyến mới.
// Có ?sao-chep=<id chuyến cũ> (nút "Sao chép chuyến") thì điền sẵn tên, ghi chú và chọn sẵn sao chép menu;
// ngày đi, hạn chốt, ngày giao để trống vì mỗi chuyến một ngày khác, chỉ cần điền ngày mới.
export default async function NewTripPage({ searchParams }: { searchParams: Promise<{ "sao-chep"?: string }> }) {
  await requireAdmin();
  const { "sao-chep": copyId } = await searchParams;

  const shop = await getShopSettings();
  const source = copyId ? await getTripById(copyId) : null; // id sai hoặc không có thì coi như tạo mới bình thường

  // Các chuyến gần đây để chọn sao chép menu (luôn gồm chuyến nguồn)
  const { data } = await createAdminClient()
    .from("trips")
    .select("id, name")
    .order("created_at", { ascending: false })
    .limit(20);
  const options = (data ?? []) as { id: string; name: string }[];
  if (source && !options.some((o) => o.id === source.id)) options.unshift({ id: source.id, name: source.name });

  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-4 px-4">
        <Link href="/quan-ly" className="inline-flex min-h-[44px] items-center font-medium text-primary">
          ← Danh sách chuyến
        </Link>
        <h1 className="text-xl font-bold">{source ? "Sao chép chuyến" : "Tạo chuyến mới"}</h1>
        {source && (
          <p className="rounded-2xl bg-primary-soft p-3 text-sm text-ink-muted">
            Sao chép từ “{source.name}”: menu được chép sang, bạn chỉ cần điền ngày mới (và đổi tên nếu muốn).
          </p>
        )}
        <TripForm
          copyOptions={options}
          initialCopyFrom={source?.id ?? ""}
          initial={
            source
              ? { name: source.name, depart_date: "", closes_at: "", delivery_date: "", note: source.note ?? "" }
              : undefined
          }
        />
      </div>
    </main>
  );
}
