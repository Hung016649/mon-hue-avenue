import "server-only";
import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET = "shop-images";
const MAX_BYTES = 2 * 1024 * 1024; // 2MB sau khi trình duyệt đã thu nhỏ; server vẫn tự kiểm lại

/** Nhận diện loại ảnh từ vài byte đầu của file (không tin tên file hay Content-Type do trình duyệt gửi) */
function sniffImageType(bytes: Uint8Array): { ext: string; mime: string } | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return { ext: "png", mime: "image/png" };
  // WebP: "RIFF" .... "WEBP"
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return { ext: "webp", mime: "image/webp" };
  }
  return null;
}

/**
 * Đưa ảnh lên Supabase Storage (bucket công khai), trả về link công khai.
 * Chỉ gọi từ Server Action đã qua requireAdmin().
 * `folder` ví dụ "items/<tripId>" hoặc "shop".
 */
export async function saveImage(file: File, folder: string): Promise<{ url: string } | { error: string }> {
  if (file.size === 0) return { error: "File ảnh trống." };
  if (file.size > MAX_BYTES) return { error: "Ảnh quá lớn (tối đa 2MB), bạn chọn ảnh nhỏ hơn nhé." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffImageType(bytes);
  if (!type) return { error: "Chỉ nhận ảnh JPG, PNG hoặc WebP." };

  const supabase = createAdminClient();
  const path = `${folder}/${randomUUID()}.${type.ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: type.mime, cacheControl: "31536000" });
  if (error) return { error: "Không tải được ảnh lên, bạn thử lại nhé." };

  return { url: supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl };
}

/** Xóa ảnh cũ khỏi Storage (cố gắng hết sức, lỗi thì bỏ qua). Chỉ xóa ảnh nằm trong bucket của shop. */
export async function deleteImageByUrl(url: string | null): Promise<void> {
  if (!url) return;
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const i = url.indexOf(marker);
  if (i < 0) return;
  try {
    await createAdminClient().storage.from(BUCKET).remove([decodeURIComponent(url.slice(i + marker.length))]);
  } catch {
    /* bỏ qua */
  }
}

/**
 * Xóa file ảnh CHỈ KHI không còn món nào (hoặc cấu hình shop) dùng đúng link đó.
 * Cần vì "Sao chép chuyến" chép luôn link ảnh, nên nhiều món ở nhiều chuyến có thể dùng chung một file;
 * xóa mù quáng sẽ làm mất ảnh của chuyến khác. Không chắc chắn (lỗi truy vấn) thì giữ lại.
 */
export async function deleteImageIfUnused(url: string | null): Promise<void> {
  if (!url) return;
  const supabase = createAdminClient();
  const items = await supabase.from("items").select("id", { count: "exact", head: true }).eq("image_url", url);
  if (items.error || (items.count ?? 0) > 0) return;
  const shop = await supabase.from("shop_settings").select("id", { count: "exact", head: true }).eq("payment_qr_url", url);
  if (shop.error || (shop.count ?? 0) > 0) return;
  await deleteImageByUrl(url);
}
