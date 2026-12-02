import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ShopHeader } from "@/components/shop-header";
import { getTripById, getTripExpense } from "@/lib/admin-trips";
import { requireAdmin } from "@/lib/auth";
import { getShopSettings } from "@/lib/shop";
import { DeleteExpenseButton } from "../../../delete-expense-button";
import { ExpenseForm } from "../../../expense-form";

// Sửa hoặc xóa một khoản chi phí
export default async function EditExpensePage({ params }: { params: Promise<{ id: string; expenseId: string }> }) {
  await requireAdmin();
  const { id, expenseId } = await params;
  const trip = await getTripById(id);
  if (!trip) notFound();
  const expense = await getTripExpense(trip.id, expenseId);
  if (!expense) notFound();
  if (trip.status === "closed") redirect(`/quan-ly/chuyen/${trip.id}/lai-lo`);

  const shop = await getShopSettings();
  return (
    <main className="pb-8">
      <ShopHeader shopName={shop.shop_name} subtitle="Quản lý chuyến" />
      <div className="space-y-4 px-4">
        <Link href={`/quan-ly/chuyen/${trip.id}/lai-lo`} className="inline-flex min-h-[44px] items-center font-medium text-primary">
          ← Không sửa nữa
        </Link>
        <h1 className="text-xl font-bold">Sửa chi phí</h1>
        <ExpenseForm
          tripId={trip.id}
          edit={{ expenseId: expense.id }}
          initial={{ category: expense.category, amount: String(expense.amount), note: expense.note ?? "" }}
        />
        <DeleteExpenseButton tripId={trip.id} expenseId={expense.id} />
      </div>
    </main>
  );
}
