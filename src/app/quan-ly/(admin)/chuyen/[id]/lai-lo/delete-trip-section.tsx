"use client";
import { useState, useTransition } from "react";
import { deleteTrip } from "./actions";

// Khung "Xóa chuyến" ở cuối màn Lãi lỗ: dùng để dọn chuyến rác. Xóa là KHÔNG khôi phục được nên hỏi kỹ.
export function DeleteTripSection({
  tripId,
  tripName,
  status,
  orders,
  items,
  expenses,
}: {
  tripId: string;
  tripName: string;
  status: "draft" | "open" | "closed";
  orders: number;
  items: number;
  expenses: number;
}) {
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Chuyến đã đóng mà có dữ liệu là lịch sử: phải mở lại trước (server cũng kiểm tra lại)
  const locked = status === "closed" && (orders > 0 || expenses > 0);
  const needName = orders > 0; // có đơn thì phải gõ đúng tên chuyến
  const nameOk = !needName || typed.trim() === tripName.trim();

  function run() {
    setError(null);
    startTransition(async () => {
      const result = await deleteTrip(tripId, typed);
      if (result?.error) setError(result.error); // thành công thì server chuyển sang danh sách chuyến
    });
  }

  return (
    <section className="space-y-3 rounded-2xl border border-danger p-4">
      <h2 className="text-lg font-bold text-danger">Xóa chuyến</h2>
      <p className="text-sm text-ink-muted">
        Dùng để dọn chuyến rác. Xóa chuyến sẽ xóa luôn đơn, món, chi phí và ảnh món của chuyến đó, <b>không khôi phục được</b>.
      </p>

      {locked ? (
        <p className="rounded-xl bg-contact-bg p-3 text-sm font-medium text-warn">
          Chuyến đã đóng và có dữ liệu ({orders} đơn, {expenses} khoản chi phí). Cần mở lại chuyến (khung phía trên) trước
          khi xóa.
        </p>
      ) : !confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="min-h-[52px] w-full rounded-2xl border border-danger font-bold text-danger"
        >
          Xóa chuyến này
        </button>
      ) : (
        <div className="space-y-3 rounded-xl bg-contact-bg p-3">
          <p className="font-medium">
            Xóa vĩnh viễn “{tripName}”? Sẽ mất: <b>{orders} đơn</b>, {items} món, {expenses} khoản chi phí.
          </p>
          {orders > 0 && (
            <p className="text-sm text-warn">
              Khách đã đặt sẽ không còn xem được đơn của họ nữa. Hãy chắc chắn đây là chuyến thử hoặc chuyến rác.
            </p>
          )}
          {needName && (
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Gõ đúng tên chuyến để xác nhận</span>
              <input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder={tripName}
                autoComplete="off"
                className="input"
              />
            </label>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
                setTyped("");
                setError(null);
              }}
              disabled={isPending}
              className="min-h-[48px] flex-1 rounded-xl border border-line bg-white font-semibold"
            >
              Không xóa
            </button>
            <button
              type="button"
              onClick={run}
              disabled={isPending || !nameOk}
              className="min-h-[48px] flex-1 rounded-xl bg-danger font-bold text-white disabled:opacity-50"
            >
              {isPending ? "Đang xóa..." : "Xóa vĩnh viễn"}
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-xl bg-contact-bg p-3 text-sm font-medium text-warn">
          {error}
        </p>
      )}
    </section>
  );
}
