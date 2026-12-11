import { FlyLink } from "./FlyLink";
import type { Locale } from "@/lib/i18n/config";
import type { ProductView } from "@/lib/products";
import { formatVnd } from "@/lib/format";
import { ProductPhoto } from "./ProductPhoto";

export function ProductCard({ product, locale, base, fromLabel }: { product: ProductView; locale: Locale; base: string; fromLabel: string }) {
  return (
    <FlyLink slug={product.slug} href={`${base}/products/${product.slug}`} className="group flex flex-col gap-5 text-ivory hover:text-ivory">
      <div className="h-[360px] overflow-hidden bg-ink-3">
        <ProductPhoto imageId={product.imageId} name={product.name} className="h-full w-full transition-transform duration-[900ms] ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.06]" />
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="font-display text-[28px] font-medium">{product.name}</h3>
        <p className="text-[13px] tracking-wide text-smoke">{product.notes}</p>
        <p className="mt-2 text-sm text-accent-light">
          {fromLabel} {formatVnd(product.minPrice, locale)}
        </p>
      </div>
    </FlyLink>
  );
}
