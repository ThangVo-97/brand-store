import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getProducts } from "@/lib/products";
import { LandingSections, PRODUCT_SECTIONS } from "@/site/sections/render";
import { loadLanding } from "./landing-data";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ store: string; locale: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { store: st, locale: l, slug } = await params;
  const { locale, page, brand } = await loadLanding(st, l, slug);
  const title = (locale === "vi" ? page.metaTitleVi : page.metaTitleEn) || page.title;
  const description = (locale === "vi" ? page.metaDescriptionVi : page.metaDescriptionEn) || brand[locale].metaDescription;
  // Layout và page cùng segment nên title.template của layout không áp dụng → tự ghép tên thương hiệu
  return { title: { absolute: `${title} · ${brand.name}` }, description, ...(page.status === "DRAFT" && { robots: { index: false, follow: false } }) };
}

/** Landing page phụ: trang tự do hoặc trang theo template */
export default async function LandingPageRoute({ params }: Params) {
  const { store: st, locale: l, slug } = await params;
  const { store, base, locale, page, preview, sections } = await loadLanding(st, l, slug);
  // Chỉ tải sản phẩm khi trang có khối cần đến (bộ sưu tập, hero 3D, gợi ý)
  const needsProducts = sections.some((s) => s.enabled && PRODUCT_SECTIONS.has(s.type));
  const products = needsProducts ? await getProducts(store.id, locale) : [];
  return (
    <>
      {preview && (
        <div role="status" className="sticky top-0 z-50 bg-accent px-5 py-2 text-center text-xs font-medium uppercase tracking-[0.15em] text-ink">
          Bản nháp “{page.title}” – chỉ admin đang đăng nhập mới thấy trang này
        </div>
      )}
      <LandingSections sections={sections} ctx={{ locale, base, store, t: getDictionary(locale), products }} />
    </>
  );
}
