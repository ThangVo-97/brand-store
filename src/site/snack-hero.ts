import "server-only";
import type { Locale } from "@/lib/i18n/config";
import { getDef } from "./sections/library";
import { getHomeSections } from "./site";

/**
 * Nội dung khối "Snack · Hero vòng cung" của trang chủ, dùng lại cho hero của trang tất cả vị.
 * Sửa một chỗ trong admin, hai trang đổi theo.
 */
export async function getSnackHeroContent(storeId: string, locale: Locale) {
  const home = (await getHomeSections(storeId)).find((x) => x.type === "snackHero");
  const def = getDef("snackHero").defaults;
  const text = (home?.content[locale] ?? def[locale]) as { hint?: string; cta?: string; autoplayLabel?: string };
  return { text, autoplay: String(home?.content.settings.autoplay ?? "5") };
}
