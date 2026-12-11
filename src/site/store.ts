import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import type { Catalog } from "@/generated/prisma/client";
import { isStoreSlug, MAIN_STORE_ID, MAIN_STORE_PARAM, storeBase } from "./store-path";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n/config";
import type { BrandSettings } from "./brand-schema";
import type { ClientBrand } from "./BrandProvider";

/** Cửa hàng (không gồm thương hiệu – thương hiệu đọc qua getBrand trong ./site.ts) */
export type StoreInfo = {
  id: string;
  slug: string | null;
  name: string;
  catalog: Catalog;
  seeded: boolean;
  bundleQty: number;
  bundleDiscount: number;
  homePageId: string | null;
};

const select = { id: true, slug: true, name: true, catalog: true, seeded: true, bundleQty: true, bundleDiscount: true, homePageId: true } as const;

export const getStoreById = cache(async (id: string): Promise<StoreInfo | null> => prisma.store.findUnique({ where: { id }, select }));

/** Tham số [store] của route nội bộ: "_" = cửa hàng chính, còn lại là slug */
export const getStoreByParam = cache(async (param: string): Promise<StoreInfo | null> => {
  if (param === MAIN_STORE_PARAM) return getStoreById(MAIN_STORE_ID);
  if (!isStoreSlug(param)) return null;
  return prisma.store.findUnique({ where: { slug: param }, select });
});

export async function listStores(): Promise<StoreInfo[]> {
  const rows = await prisma.store.findMany({ select, orderBy: { createdAt: "asc" } });
  // Cửa hàng chính luôn đứng đầu
  return rows.sort((a, b) => Number(b.id === MAIN_STORE_ID) - Number(a.id === MAIN_STORE_ID));
}

/** Đơn vị của biến thể: nước hoa theo ml, snack theo gram */
export const unitOf = (catalog: Catalog) => (catalog === "SNACK" ? "g" : "ml");

export const baseOf = (store: Pick<StoreInfo, "slug">, locale: Locale) => storeBase(store.slug, locale);

/** Cửa hàng + ngôn ngữ của một trang khách. Sai ngôn ngữ / không có cửa hàng → 404. */
export const loadShop = cache(async (storeParam: string, localeParam: string) => {
  if (!isLocale(localeParam)) notFound();
  const store = await getStoreByParam(storeParam);
  if (!store) notFound();
  const locale: Locale = localeParam;
  return { store, locale, base: storeBase(store.slug, locale) };
});

/** Giá trị cho <BrandProvider> */
export function clientBrandOf(store: StoreInfo, brand: BrandSettings, locale: Locale): ClientBrand {
  return {
    name: brand.name,
    wordmark: brand.wordmark,
    productLine: brand.productLine,
    collectionName: brand[locale].collectionName,
    fonts: brand.fonts,
    storeId: store.id,
    base: storeBase(store.slug, locale),
    catalog: store.catalog,
    unit: unitOf(store.catalog),
    bundle: { qty: store.bundleQty, discount: store.bundleDiscount },
  };
}
