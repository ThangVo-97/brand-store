import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import { getBrand, getPageBySlug, resolvePageSections } from "@/site/site";
import { effectiveBrand } from "@/site/page-brand";
import { loadShop } from "@/site/store";

/**
 * Dữ liệu chung cho layout + page của một landing page phụ.
 * Bản nháp: chỉ admin xem được (kiểm tra ở đây để layout cũng không lộ logo/tên của bản nháp).
 */
export const loadLanding = cache(async (storeParam: string, localeParam: string, slug: string) => {
  const { store, locale, base } = await loadShop(storeParam, localeParam);
  const page = await getPageBySlug(store.id, slug);
  if (!page) notFound();
  if (page.isHome) redirect(base);
  const preview = page.status === "DRAFT";
  if (preview && !(await verifySessionToken((await cookies()).get(ADMIN_COOKIE)?.value))) notFound();

  const [site, sections] = await Promise.all([getBrand(store.id), resolvePageSections(page.id)]);
  const brand = page.brand ? effectiveBrand(site, page.brand) : site;
  const nav = sections.flatMap((s) => {
    const label = locale === "vi" ? s.navLabelVi : s.navLabelEn;
    return s.enabled && s.anchor && label ? [{ href: `#${s.anchor}`, label }] : [];
  });
  return { store, locale, base, page, preview, brand, sections, nav };
});
