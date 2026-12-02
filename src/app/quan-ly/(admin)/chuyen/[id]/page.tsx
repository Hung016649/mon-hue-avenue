import { redirect } from "next/navigation";

// Theo thiết kế, "Mở chuyến" đi thẳng vào màn Danh sách đơn của chuyến.
// (id sai hoặc chuyến không tồn tại thì trang đơn tự báo 404.)
export default async function TripIndexPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/quan-ly/chuyen/${id}/don`);
}
