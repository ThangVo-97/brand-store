"use client";

import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import { fill, type Dictionary } from "@/lib/i18n/dictionaries";
import { useCart, cartTotals } from "@/lib/cart-store";
import { SHOP } from "@/lib/config";
import { formatVnd } from "@/lib/format";
import { ProductThumb } from "./ProductThumb";
import { useBrand } from "@/site/BrandProvider";
import { OrderTotals } from "./OrderSummary";
import { useHydrated } from "./useHydrated";

export function CartView({ t, locale }: { t: Dictionary["cart"]; locale: Locale }) {
  const ready = useHydrated();
  const { lines, setQuantity, remove } = useCart();
  const { base, unit, bundle } = useBrand();
  if (!ready) return <div className="h-64" />;

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-6 py-24 text-center">
        <p className="font-display text-3xl">{t.empty}</p>
        <Link href={`${base}#collection`} className="btn-ghost">{t.continue}</Link>
      </div>
    );
  }

  const { subtotal, discount } = cartTotals(lines, bundle);
  const missing = SHOP.freeShippingFrom - (subtotal - discount);

  return (
    <div className="flex flex-wrap items-start gap-12">
      <ul className="flex min-w-0 flex-[2_1_560px] flex-col border-t border-ivory/15">
        {lines.map((l) => (
          <li key={l.key} className="flex flex-wrap items-center gap-6 border-b border-ivory/15 py-6">
            <Link href={`${base}/products/${l.slug}`} className="h-32 w-24 shrink-0 overflow-hidden bg-ink-3">
              <ProductThumb name={l.name} imageId={l.imageId} className="h-full w-full" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Link href={`${base}/products/${l.slug}`} className="font-display text-2xl text-ivory hover:text-accent-light">{l.name}</Link>
              <span className="text-sm text-smoke">{l.sizeMl} {unit} · {formatVnd(l.price, locale)}</span>
              {l.pack && <span className="w-fit bg-accent px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.12em] text-ink">{fill(t.packBadge, { n: bundle.qty })}</span>}
              {l.engraving && <span className="text-sm text-sand">{t.engraving}: <em className="font-display text-base">“{l.engraving}”</em></span>}
              {l.giftWrap && <span className="text-sm text-sand">{t.giftWrap}</span>}
            </div>
            {l.pack ? (
              <span className="min-w-[122px] text-center text-sm text-smoke">× {l.quantity}</span>
            ) : (
              <div className="flex items-center border border-ivory/30">
                <button type="button" aria-label="−" onClick={() => setQuantity(l.key, l.quantity - 1)} className="h-11 w-10">−</button>
                <span className="min-w-8 text-center text-sm">{l.quantity}</span>
                <button type="button" aria-label="+" onClick={() => setQuantity(l.key, l.quantity + 1)} className="h-11 w-10">+</button>
              </div>
            )}
            <span className="w-32 text-right text-sm">{formatVnd(l.price * l.quantity, locale)}</span>
            <button type="button" onClick={() => remove(l.key)} className="text-xs uppercase tracking-[0.15em] text-ash hover:text-accent-light">
              {l.pack ? t.removePack : t.remove}
            </button>
          </li>
        ))}
      </ul>

      <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-6 border border-ivory/10 bg-ink-2 p-8">
        <OrderTotals lines={lines} t={t} locale={locale} />
        {missing > 0 && <p className="text-xs text-accent-light">{fill(t.freeShippingHint, { amount: formatVnd(missing, locale) })}</p>}
        <Link href={`${base}/checkout`} className="btn-primary w-full">{t.checkout}</Link>
        <Link href={`${base}#collection`} className="text-center text-xs uppercase tracking-[0.15em] text-smoke hover:text-accent-light">{t.continue}</Link>
      </aside>
    </div>
  );
}
