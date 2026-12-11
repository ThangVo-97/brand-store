import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { locales } from "@/lib/i18n/config";
import { storeBase } from "@/site/store-path";

export const dynamic = "force-dynamic";

/** Mọi cửa hàng: trang chủ, sản phẩm đang bán, landing page đang chạy */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const stores = await prisma.store.findMany({
    select: {
      slug: true,
      homePageId: true,
      products: { where: { active: true }, select: { slug: true, updatedAt: true } },
      pages: { where: { status: "PUBLISHED" }, select: { id: true, slug: true, updatedAt: true } },
    },
  });
  return stores.flatMap((s) =>
    locales.flatMap((l) => {
      const base = `${site}${storeBase(s.slug, l)}`;
      return [
        { url: base, changeFrequency: "weekly" as const, priority: 1 },
        ...s.products.map((p) => ({ url: `${base}/products/${p.slug}`, lastModified: p.updatedAt, priority: 0.8 })),
        ...s.pages.filter((p) => p.id !== s.homePageId).map((p) => ({ url: `${base}/p/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 })),
      ];
    }),
  );
}
