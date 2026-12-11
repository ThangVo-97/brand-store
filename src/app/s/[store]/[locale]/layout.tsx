import type { Metadata } from "next";
import "../../../globals.css";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PopHeader } from "@/components/pop/PopHeader";
import { PopFooter } from "@/components/pop/PopFooter";
import { SmoothScroll } from "@/components/SmoothScroll";
import { getBrand, getNav } from "@/site/site";
import { fontsHref, themeCss } from "@/site/brand-schema";
import { BrandProvider } from "@/site/BrandProvider";
import { clientBrandOf, loadShop } from "@/site/store";
import { storeBase } from "@/site/store-path";

// Thương hiệu đọc từ database mỗi lần tải: sửa trong admin là thấy ngay, không cần build lại
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ store: string; locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { store: s, locale: l } = await params;
  const { store, locale } = await loadShop(s, l);
  const brand = await getBrand(store.id);
  const text = brand[locale];
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    metadataBase: new URL(site),
    title: { default: text.metaTitle, template: `%s · ${brand.name}` },
    description: text.metaDescription,
    alternates: { languages: { vi: storeBase(store.slug, "vi"), en: storeBase(store.slug, "en") } },
    openGraph: { title: text.metaTitle, description: text.metaDescription, siteName: brand.name, locale: locale === "vi" ? "vi_VN" : "en_US", type: "website" },
  };
}

/** Cửa hàng nước hoa dùng header/footer sang trọng; cửa hàng snack dùng header/footer kiểu "pop" */
export default async function StoreLayout({ children, params }: Params & { children: React.ReactNode }) {
  const { store: s, locale: l } = await params;
  const { store, locale } = await loadShop(s, l);
  const t = getDictionary(locale);
  const [brand, nav] = await Promise.all([getBrand(store.id), getNav(store.id, locale)]);
  const pop = store.catalog === "SNACK";

  return (
    <html lang={locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={fontsHref(brand.fonts)} />
        <style dangerouslySetInnerHTML={{ __html: themeCss(brand) }} />
      </head>
      <body className={`min-h-screen bg-ink text-ivory ${pop ? "pop" : ""}`}>
        <BrandProvider value={clientBrandOf(store, brand, locale)}>
          <SmoothScroll />
          {pop ? (
            <>
              <PopHeader locale={locale} t={t.nav} brand={brand} nav={nav} />
              <main>{children}</main>
              <PopFooter locale={locale} t={t} brand={brand} nav={nav} />
            </>
          ) : (
            <>
              <SiteHeader locale={locale} t={t.nav} wordmark={brand.wordmark} nav={nav} />
              <main>{children}</main>
              <SiteFooter locale={locale} t={t} brand={brand} nav={nav} />
            </>
          )}
        </BrandProvider>
      </body>
    </html>
  );
}
