import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { locales } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const [products, pages, settings] = await Promise.all([
    prisma.product.findMany({ where: { active: true }, select: { slug: true, updatedAt: true } }),
    prisma.landingPage.findMany({ where: { status: "PUBLISHED" }, select: { id: true, slug: true, updatedAt: true } }),
    prisma.siteSettings.findUnique({ where: { id: "default" }, select: { homePageId: true } }),
  ]);
  const landing = pages.filter((p) => p.id !== settings?.homePageId);
  return locales.flatMap((l) => [
    { url: `${site}/${l}`, changeFrequency: "weekly" as const, priority: 1 },
    ...products.map((p) => ({ url: `${site}/${l}/products/${p.slug}`, lastModified: p.updatedAt, priority: 0.8 })),
    ...landing.map((p) => ({ url: `${site}/${l}/p/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 })),
  ]);
}
