"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { ProductView } from "@/lib/products";
import type { Locale } from "@/lib/i18n/config";
import { formatVnd } from "@/lib/format";
import { SHOP } from "@/lib/config";
import { useCart } from "@/lib/cart-store";
import { useBrand } from "@/site/BrandProvider";
import { inkOn } from "./color";
import { ProductPhoto } from "../ProductPhoto";
import { crunch, flyToCart } from "./fx";
import { lineOf } from "./useAddBag";

/** Phần mua của trang vị: gói lớn (lật xem mặt sau khi rê chuột), chọn khối lượng, số lượng, thêm vào giỏ */
export function SnackPurchase({ product, locale }: { product: ProductView; locale: Locale }) {
  const { unit, base } = useBrand();
  const { add } = useCart();
  const vi = locale === "vi";
  const sorted = [...product.variants].sort((a, b) => a.sizeMl - b.sizeMl);
  const [vid, setVid] = useState((sorted.find((v) => v.stock > 0) ?? sorted[0])?.id);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const bag = useRef<HTMLDivElement>(null);
  const variant = sorted.find((v) => v.id === vid);
  const fg = inkOn(product.tint);
  const out = !variant || variant.stock <= 0;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-2">
      <div className="relative mx-auto aspect-[4/5] w-full max-w-[460px]">
        <div ref={bag} className="h-full w-full animate-[bag-float_6s_ease-in-out_infinite] overflow-hidden rounded-[28px] border-[8px] border-[#fffaf0] bg-[#fffaf0] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]">
          <ProductPhoto imageId={product.imageId} name={product.name} eager className="h-full w-full rounded-[20px] text-[#17110d]" />
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] opacity-75">{product.notes}</p>
        <h1 className="font-display text-[clamp(52px,7vw,112px)] font-extrabold uppercase leading-[0.86] tracking-tight">{product.name}</h1>
        {product.tagline && <p className="text-lg opacity-90">{product.tagline}</p>}

        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] opacity-70">{vi ? "Khối lượng" : "Size"}</legend>
          {sorted.map((v) => (
            <label key={v.id} className={`flex cursor-pointer flex-col rounded-2xl border-2 px-5 py-3 transition ${v.id === vid ? "" : "border-current/30 opacity-80"} ${v.stock <= 0 ? "cursor-not-allowed opacity-40" : ""}`} style={v.id === vid ? { background: fg, color: product.tint, borderColor: fg } : undefined}>
              <input type="radio" name="size" className="sr-only" checked={v.id === vid} disabled={v.stock <= 0} onChange={() => setVid(v.id)} />
              <span className="font-display text-xl font-extrabold">{v.sizeMl} {unit}</span>
              <span className="text-xs">{v.stock <= 0 ? (vi ? "Hết hàng" : "Sold out") : formatVnd(v.price, locale)}</span>
            </label>
          ))}
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-14 items-center rounded-full border-2 border-current">
            <button type="button" aria-label="−" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-full w-12 text-xl">−</button>
            <span className="min-w-8 text-center font-display text-lg font-extrabold" aria-live="polite">{qty}</span>
            <button type="button" aria-label="+" onClick={() => setQty((q) => Math.min(SHOP.maxQtyPerLine, q + 1))} className="h-full w-12 text-xl">+</button>
          </div>
          <button
            type="button"
            disabled={out}
            onClick={() => {
              if (!variant) return;
              add(lineOf(product, variant, qty));
              flyToCart(bag.current);
              crunch();
              setAdded(true);
            }}
            className="flex h-14 flex-1 items-center justify-center rounded-full px-8 text-sm font-bold uppercase tracking-[0.12em] shadow-lg transition hover:scale-[1.03] disabled:opacity-40 sm:flex-none"
            style={{ background: fg, color: product.tint }}
          >
            {out ? (vi ? "Hết hàng" : "Sold out") : `${vi ? "Thêm vào giỏ" : "Add to basket"} · ${formatVnd((variant?.price ?? 0) * qty, locale)}`}
          </button>
        </div>
        {added && (
          <p role="status" className="flex flex-wrap items-center gap-3 text-sm">
            ✓ {vi ? "Đã thêm vào giỏ." : "Added to your basket."}
            <Link href={`${base}/cart`} className="font-bold underline underline-offset-4">{vi ? "Xem giỏ" : "View basket"} →</Link>
          </p>
        )}
      </div>
    </div>
  );
}
