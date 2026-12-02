"use client";
import { useEffect, useRef, useState } from "react";

// Ô chọn ảnh: chọn xong tự THU NHỎ ngay trên điện thoại (ảnh chụp thường 3 đến 8MB) rồi mới gửi lên server.
// File đã thu nhỏ được đặt lại vào chính ô <input type="file"> nên form gửi đi như bình thường.

type Props = {
  name?: string; // tên trường file gửi lên server
  currentUrl?: string | null; // ảnh hiện có (khi sửa)
  maxSide?: number; // cạnh dài tối đa sau khi thu nhỏ
  format?: "jpeg" | "png"; // QR nên dùng png cho nét
  label: string;
  hint?: string;
};

/** Thu nhỏ ảnh bằng <canvas>. Lỗi (ví dụ định dạng trình duyệt không đọc được) thì ném ra. */
async function resize(file: File, maxSide: number, format: "jpeg" | "png"): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  if (format === "jpeg") {
    ctx.fillStyle = "#ffffff"; // nền trắng cho ảnh PNG trong suốt
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const mime = format === "png" ? "image/png" : "image/jpeg";
  const blob: Blob | null = await new Promise((resolve) => canvas.toBlob(resolve, mime, 0.85));
  if (!blob) throw new Error("no blob");
  return new File([blob], `image.${format === "png" ? "png" : "jpg"}`, { type: mime });
}

export function ImageField({ name = "image", currentUrl, maxSide = 900, format = "jpeg", label, hint }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);

  // Sau khi server trả lỗi, React tự "reset" form và ô chọn file bị rỗng; xóa luôn bản xem trước
  // để không hiện ảnh mà thực ra không còn file nào được gửi (người dùng sẽ chọn lại ảnh).
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const onReset = () => setPreview(null);
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, []);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setError(null);
    if (!file) return;
    try {
      const small = await resize(file, maxSide, format);
      const dt = new DataTransfer();
      dt.items.add(small);
      if (inputRef.current) inputRef.current.files = dt.files; // thay file gốc bằng file đã thu nhỏ
      setPreview(URL.createObjectURL(small));
      setRemoved(false);
    } catch {
      if (inputRef.current) inputRef.current.value = "";
      setPreview(null);
      setError("Không đọc được ảnh này, bạn thử ảnh khác (JPG hoặc PNG) nhé.");
    }
  }

  const shown = preview ?? (removed ? null : (currentUrl ?? null));

  return (
    <div>
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <div className="flex items-center gap-3">
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="" className="h-[88px] w-[88px] shrink-0 rounded-xl border border-line object-cover" />
        ) : (
          <div className="flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-xl bg-primary-soft text-xs text-ink-muted">
            Chưa có ảnh
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <input
            ref={inputRef}
            name={name}
            type="file"
            accept="image/*"
            onChange={onChange}
            className="block w-full text-sm file:mr-3 file:min-h-[44px] file:rounded-xl file:border file:border-primary file:bg-white file:px-3 file:font-semibold file:text-primary"
          />
          {(currentUrl || preview) && (
            <label className="flex min-h-[44px] items-center gap-2 text-sm">
              <input
                type="checkbox"
                name={`remove_${name}`}
                checked={removed}
                onChange={(e) => {
                  setRemoved(e.target.checked);
                  if (e.target.checked) {
                    setPreview(null);
                    if (inputRef.current) inputRef.current.value = "";
                  }
                }}
                className="h-5 w-5"
              />
              Xóa ảnh này
            </label>
          )}
        </div>
      </div>
      {hint && <p className="mt-1 text-sm text-ink-muted">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-sm font-medium text-warn">
          {error}
        </p>
      )}
    </div>
  );
}
