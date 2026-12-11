import { z } from "zod";
import type { Locale } from "@/lib/i18n/config";

/**
 * ĐƯỜNG DẪN CỬA HÀNG (dùng được ở middleware, server và client – không đụng database)
 * - Cửa hàng chính: /vi, /vi/products/<slug>, /vi/p/<trang>
 * - Cửa hàng khác:  /<slug>/vi, /<slug>/vi/products/<slug>, /<slug>/vi/p/<trang>
 * Bên trong app, middleware rewrite sang /s/<store>/<locale>/… và /landing/<store>/<locale>/<trang>,
 * với <store> = "_" cho cửa hàng chính.
 */
export const MAIN_STORE_ID = "default";
export const MAIN_STORE_PARAM = "_";

/** Đoạn đầu đường dẫn đã có chủ: không dùng làm slug cửa hàng */
export const RESERVED_STORE_SLUGS = new Set([
  "vi", "en", "admin", "api", "media", "assets", "s", "landing", "p", "cart", "checkout", "products", "_next", "static", "public",
  "robots.txt", "sitemap.xml", "favicon.ico",
]);

/** Các trang của cửa hàng chính có thể gõ thiếu ngôn ngữ (/cart → /vi/cart) */
export const MAIN_STORE_ROUTES = new Set(["cart", "checkout", "products", "p"]);

export const storeSlugSchema = z
  .string()
  .trim()
  .min(2, "Tối thiểu 2 ký tự")
  .max(40, "Tối đa 40 ký tự")
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Chữ thường không dấu, số, nối bằng dấu gạch ngang")
  .refine((v) => !RESERVED_STORE_SLUGS.has(v), "Tên này đã được hệ thống dùng, hãy chọn tên khác");

export function isStoreSlug(v: string) {
  return storeSlugSchema.safeParse(v).success;
}

/** Gốc đường dẫn của cửa hàng theo ngôn ngữ: "/vi" hoặc "/snack/vi" */
export function storeBase(slug: string | null | undefined, locale: Locale) {
  return slug ? `/${slug}/${locale}` : `/${locale}`;
}

/** Tham số [store] trong route nội bộ */
export function storeParam(slug: string | null | undefined) {
  return slug || MAIN_STORE_PARAM;
}

/** Đổi ngôn ngữ của đường dẫn hiện tại: "/snack/vi/cart" + en → "/snack/en/cart" */
export function switchLocalePath(pathname: string, base: string, next: Locale) {
  const nextBase = base.replace(/\/(vi|en)$/, `/${next}`);
  return pathname.startsWith(base) ? nextBase + pathname.slice(base.length) : nextBase;
}
