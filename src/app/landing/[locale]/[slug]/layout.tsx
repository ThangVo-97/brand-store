import type { Metadata } from "next";
import "../../../globals.css";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SmoothScroll } from "@/components/SmoothScroll";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { getNav } from "@/site/site";
import { fontsHref, themeCss } from "@/site/brand-schema";
import { BrandProvider } from "@/site/BrandProvider";
import { loadLanding } from "./landing-data";

/**
 * Layout riêng cho landing page phụ (/vi/p/<slug>, middleware rewrite sang /landing/vi/<slug>).
 * Mỗi trang có thể mang thương hiệu riêng: màu, font, logo, header/footer kiểu landing.
 */
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params;
  const { brand, page } = await loadLanding(locale, slug);
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    metadataBase: new URL(site),
    title: { default: brand.name, template: `%s · ${brand.name}` },
    alternates: { canonical: `/${locale}/p/${page.slug}`, languages: { vi: `/vi/p/${page.slug}`, en: `/en/p/${page.slug}` } },
    openGraph: { siteName: brand.name, locale: locale === "vi" ? "vi_VN" : "en_US", type: "website" },
  };
}

export default async function LandingLayout({ children, params }: Params & { children: React.ReactNode }) {
  const { locale: l, slug } = await params;
  const { locale, page, brand, nav } = await loadLanding(l, slug);
  const own = page.brand;
  const cta = own && own.cta.href && (locale === "vi" ? own.cta.labelVi : own.cta.labelEn) ? { label: locale === "vi" ? own.cta.labelVi : own.cta.labelEn, href: own.cta.href } : null;
  const t = getDictionary(locale);

  return (
    <html lang={locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={fontsHref(brand.fonts)} />
        <style dangerouslySetInnerHTML={{ __html: themeCss(brand) }} />
      </head>
      <body className="min-h-screen bg-ink text-ivory">
        <BrandProvider value={{ name: brand.name, wordmark: brand.wordmark, productLine: brand.productLine, collectionName: brand[locale].collectionName, fonts: brand.fonts }}>
          <SmoothScroll />
          {own ? (
            <>
              <LandingHeader locale={locale} wordmark={own.wordmark} logo={own.logo} nav={nav} cta={cta} />
              <main>{children}</main>
              <LandingFooter locale={locale} brand={own} nav={nav} />
            </>
          ) : (
            <>
              <SiteHeader locale={locale} t={t.nav} wordmark={brand.wordmark} nav={await getNav(locale)} />
              <main>{children}</main>
              <SiteFooter locale={locale} t={t} brand={brand} nav={await getNav(locale)} />
            </>
          )}
        </BrandProvider>
      </body>
    </html>
  );
}
