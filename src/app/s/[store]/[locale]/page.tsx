import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getProducts } from "@/lib/products";
import { getHomePage, getHomeSections } from "@/site/site";
import { LandingSections } from "@/site/sections/render";
import { loadShop } from "@/site/store";

// Sản phẩm và các khối landing page đọc từ database mỗi lần tải
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ store: string; locale: string }> };

/** SEO riêng của trang chủ (nếu có), không thì dùng của thương hiệu ở layout */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { store: s, locale: l } = await params;
  const { store, locale } = await loadShop(s, l);
  const page = await getHomePage(store.id);
  if (!page) return {};
  const title = locale === "vi" ? page.metaTitleVi : page.metaTitleEn;
  const description = locale === "vi" ? page.metaDescriptionVi : page.metaDescriptionEn;
  return { ...(title && { title: { absolute: title } }), ...(description && { description }) };
}

/** Trang chủ = landing page được chọn trong admin → Giao diện → Landing pages */
export default async function HomePage({ params }: Params) {
  const { store: s, locale: l } = await params;
  const { store, locale, base } = await loadShop(s, l);
  const [products, sections] = await Promise.all([getProducts(store.id, locale), getHomeSections(store.id)]);
  return <LandingSections sections={sections} ctx={{ locale, base, store, t: getDictionary(locale), products }} />;
}
