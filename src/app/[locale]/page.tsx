import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getProducts } from "@/lib/products";
import { getSections } from "@/site/site";
import { LandingSections } from "@/site/sections/render";

// Sản phẩm và các khối landing page đọc từ database mỗi lần tải
export const dynamic = "force-dynamic";

/** Trang chủ ghép từ các khối trong admin → Giao diện → Landing page */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [products, sections] = await Promise.all([getProducts(locale), getSections()]);
  return <LandingSections sections={sections} ctx={{ locale, t: getDictionary(locale), products }} />;
}
