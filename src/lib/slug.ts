import { randomInt } from "node:crypto";

const SUFFIX_CHARS = "abcdefghijkmnpqrstuvwxyz23456789"; // bỏ ký tự dễ nhầm: l, o, 0, 1

/** "Chuyến Huế tháng 12" -> "chuyen-hue-thang-12" (bỏ dấu tiếng Việt, chỉ còn a-z, 0-9 và gạch nối) */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // bỏ dấu
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

/** Slug cho link chuyến: tên không dấu + đuôi ngẫu nhiên 4 ký tự, ví dụ "chuyen-hue-thang-12-k3x9" */
export function makeTripSlug(name: string): string {
  let suffix = "";
  for (let i = 0; i < 4; i++) suffix += SUFFIX_CHARS[randomInt(SUFFIX_CHARS.length)];
  const base = slugify(name) || "chuyen";
  return `${base}-${suffix}`;
}
