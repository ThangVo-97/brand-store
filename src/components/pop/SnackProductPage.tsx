import Link from "next/link";
import type { ProductView } from "@/lib/products";
import type { Locale } from "@/lib/i18n/config";
import { formatVnd } from "@/lib/format";
import { SHOP } from "@/lib/config";
import { SnackDetail, type HeroStep } from "./SnackDetail";
import { inkOn } from "./color";
import { SnackRack } from "./SnackRack";

/** Trang chi tiết một vị snack: màn ảnh tròn + thuộc tính (như hero phóng to), mô tả, kệ vị khác */
export function SnackProductPage({ product, all, locale, base, brandName, steps }: { product: ProductView; all: ProductView[]; locale: Locale; base: string; brandName: string; steps: HeroStep[] }) {
  const vi = locale === "vi";
  const fg = inkOn(product.tint);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    brand: { "@type": "Brand", name: brandName },
    offers: product.variants.map((v) => ({ "@type": "Offer", priceCurrency: "VND", price: v.price, availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", name: `${v.sizeMl} g` })),
  };
  const others = all.filter((p) => p.id !== product.id);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {/* màn đầu: cùng bố cục với hero lúc phóng to (ảnh tròn + thuộc tính vòng cung), có nút quay lại */}
      <SnackDetail product={product} index={Math.max(0, all.findIndex((p) => p.id === product.id))} count={all.length} steps={steps} backHref={`${base}/products`} cta={vi ? "Xem thêm" : "More"} />
      <section id="chi-tiet" className="scroll-mt-20 bg-ink py-20 text-ivory">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-6 md:grid-cols-[1fr_1.4fr] md:px-10">
          <h2 className="font-display text-[clamp(40px,5vw,72px)] font-extrabold uppercase leading-[0.9] tracking-tight">{vi ? "Vị này có gì?" : "What's in it?"}</h2>
          <div className="flex flex-col gap-5 text-[17px] leading-8 text-sand">
            <p>{product.description}</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-smoke">
              {vi ? `Miễn phí giao hàng từ ${formatVnd(SHOP.freeShippingFrom, locale)}` : `Free shipping from ${formatVnd(SHOP.freeShippingFrom, locale)}`}
            </p>
          </div>
        </div>
      </section>
      {others.length > 0 && <SnackRack products={others} locale={locale} c={{ eyebrow: vi ? "Thử thêm" : "Try next", title: vi ? "Vị khác" : "More flavors", hint: vi ? "Kéo thước để lướt" : "Drag the ruler" }} />}
    </>
  );
}
