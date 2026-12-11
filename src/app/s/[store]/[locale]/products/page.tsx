import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getProducts } from "@/lib/products";
import { loadShop } from "@/site/store";
import { getSnackHeroContent } from "@/site/snack-hero";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { SnackGrid } from "@/components/pop/SnackGrid";
import { SnackHero } from "@/components/pop/SnackHero";
import { SnackPack } from "@/components/pop/SnackPack";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ store: string; locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { store: s, locale: l } = await params;
  const { store, locale } = await loadShop(s, l);
  const vi = locale === "vi";
  return { title: store.catalog === "SNACK" ? (vi ? "Tất cả vị" : "All flavors") : getDictionary(locale).nav.collection };
}

/** Danh sách tất cả sản phẩm đang bán của cửa hàng */
export default async function ProductsPage({ params }: Params) {
  const { store: s, locale: l } = await params;
  const { store, locale, base } = await loadShop(s, l);
  const t = getDictionary(locale);
  const products = await getProducts(store.id, locale);
  const vi = locale === "vi";

  if (store.catalog === "SNACK") {
    const n = String(products.length).padStart(2, "0");
    // Hero lấy nội dung + cài đặt từ khối "Snack · Hero vòng cung" của trang chủ (sửa một chỗ, hai trang đổi theo)
    const { text: heroText, autoplay } = await getSnackHeroContent(store.id, locale);
    return (
      <>
        {/* Cùng khối hero của trang chủ: sửa hero là trang này đổi theo */}
        <SnackHero
          id="top"
          products={products}
          autoplay={autoplay}
          c={{
            hint: heroText.hint ?? (vi ? "Vuốt để xem · Bấm vào gói để xem vị · Cuộn để xem tất cả" : "Swipe to browse · Tap a bag to open · Scroll for everything"),
            cta: heroText.cta ?? (vi ? "Xem vị này" : "See this flavor"),
            autoplayLabel: heroText.autoplayLabel ?? (vi ? "Tự chạy" : "Autoplay"),
          }}
        />
        <SnackGrid
          products={products}
          locale={locale}
          c={{
            eyebrow: vi ? `Tất cả · ${n} vị` : `Everything · ${n} flavors`,
            title: vi ? "Tất cả vị" : "All flavors",
            text: vi ? "Bấm + để thả gói vào giỏ, bấm vào tên để xem chi tiết từng vị." : "Hit + to toss a bag in your basket, tap a name to see the flavor.",
            added: vi ? "Đã vào giỏ!" : "In the basket!",
          }}
        />
        {store.bundleDiscount > 0 && (
          <SnackPack
            products={products}
            locale={locale}
            c={{
              eyebrow: vi ? "Tự chọn combo" : "Build a box",
              title: vi ? `Chọn ${store.bundleQty} gói` : `Build your ${store.bundleQty}-pack`,
              highlight: vi ? "Tiết kiệm {amount}" : "& save {amount}",
              hint: vi ? "Kéo hoặc bấm gói để bỏ vào khay" : "Drag or tap bags into the tray",
              pick: vi ? "Chọn thêm {n} gói" : "Pick {n} more",
              add: vi ? "Thêm combo vào giỏ" : "Add bundle to basket",
            }}
          />
        )}
      </>
    );
  }

  return (
    <section className="container-x py-20">
      <p className="eyebrow mb-4">{t.nav.collection}</p>
      <h1 className="heading-xl mb-14">{t.nav.collection}</h1>
      {products.length === 0 ? (
        <p className="text-smoke">{vi ? "Chưa có sản phẩm." : "No products yet."}</p>
      ) : (
        <Reveal stagger={0.08} className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-7">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} locale={locale} base={base} fromLabel={t.collection.from} />
          ))}
        </Reveal>
      )}
    </section>
  );
}
