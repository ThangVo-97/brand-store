import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getProducts } from "@/lib/products";
import { getHomePage, getHomeSections } from "@/site/site";
import { LandingSections } from "@/site/sections/render";

// Sản phẩm và các khối landing page đọc từ database mỗi lần tải
export const dynamic = "force-dynamic";

/** SEO riêng của trang chủ (nếu có), không thì dùng của thương hiệu ở layout */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const page = isLocale(locale) ? await getHomePage() : null;
  if (!page) return {};
  const title = locale === "vi" ? page.metaTitleVi : page.metaTitleEn;
  const description = locale === "vi" ? page.metaDescriptionVi : page.metaDescriptionEn;
  return { ...(title && { title: { absolute: title } }), ...(description && { description }) };
}

/** Trang chủ = landing page được chọn trong admin → Giao diện → Landing pages */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [products, sections] = await Promise.all([getProducts(locale), getHomeSections()]);
  return <LandingSections sections={sections} ctx={{ locale, t: getDictionary(locale), products }} />;
}
