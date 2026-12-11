"use client";

import { FlyLink } from "../FlyLink";
import { useEffect, useRef, useState } from "react";
import type { ProductView } from "@/lib/products";
import { formatVnd } from "@/lib/format";
import { fill } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { useBrand } from "@/site/BrandProvider";
import { ProductPhoto } from "../ProductPhoto";

type Text = { eyebrow: string; title: string; hint: string };

/** KỆ VỊ: hàng gói treo ngang, lướt bằng thanh thước (đồng bộ hai chiều với thanh cuộn) */
export function SnackRack({ id, products, c, locale }: { id?: string; products: ProductView[]; c: Text; locale: Locale }) {
  const { base } = useBrand();
  const rail = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(0);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const on = () => setPos(el.scrollWidth > el.clientWidth ? (el.scrollLeft / (el.scrollWidth - el.clientWidth)) * 1000 : 0);
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, []);

  const scrub = (v: number) => {
    setPos(v);
    const el = rail.current;
    if (el) el.scrollLeft = (v / 1000) * (el.scrollWidth - el.clientWidth);
  };

  return (
    <section id={id} className="overflow-hidden bg-ink-2 py-24 text-ivory md:py-32">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        {c.eyebrow && <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-smoke">{fill(c.eyebrow, { n: String(products.length).padStart(2, "0") })}</p>}
        <h2 className="font-display text-[clamp(52px,7vw,104px)] font-extrabold uppercase leading-[0.88] tracking-tight">{c.title}</h2>
      </div>
      {/* thanh treo */}
      <div className="relative mt-12">
        <div aria-hidden className="absolute inset-x-0 top-3 h-[6px] bg-gradient-to-b from-[#b7ab97] to-[#8c816f] shadow" />
        <div ref={rail} className="flex snap-x gap-8 overflow-x-auto px-6 pb-6 pt-0 [scrollbar-width:none] md:px-10 [&::-webkit-scrollbar]:hidden">
          {products.map((p) => {
            const min = Math.min(...p.variants.map((v) => v.price));
            return (
              <FlyLink key={p.id} slug={p.slug} href={`${base}/products/${p.slug}`} className="group flex w-[200px] shrink-0 snap-start flex-col items-center text-center md:w-[230px]">
                <span aria-hidden className="h-6 w-3 rounded-b-full border-2 border-t-0 border-[#8c816f]" />
                <span className="origin-top transition-transform duration-500 group-hover:animate-[swing_1s_ease-in-out]">
                  <span className="block h-[260px] w-[200px] overflow-hidden rounded-2xl border-[6px] shadow-[0_22px_30px_-14px_rgba(0,0,0,0.45)] md:h-[300px] md:w-[230px]" style={{ borderColor: p.tint }}>
                    <ProductPhoto imageId={p.imageId} name={p.name} className="h-full w-full" />
                  </span>
                </span>
                <span className="mt-4 font-display text-lg font-extrabold uppercase leading-tight">{p.name}</span>
                <span className="mt-1 text-xs text-smoke">{p.notes}</span>
                {Number.isFinite(min) && <span className="mt-2 font-mono text-[11px] uppercase tracking-[0.15em] text-accent-light">{locale === "vi" ? "Từ" : "From"} {formatVnd(min, locale)}</span>}
              </FlyLink>
            );
          })}
        </div>
      </div>
      {/* thước */}
      <div className="mx-auto mt-6 flex max-w-[1400px] items-center gap-6 px-6 md:px-10">
        <div className="relative h-10 flex-1">
          <div aria-hidden className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between">
            {Array.from({ length: 41 }, (_, k) => <span key={k} className={`w-px bg-ivory/40 ${k % 5 === 0 ? "h-5" : "h-2.5"}`} />)}
          </div>
          <input
            type="range"
            min={0}
            max={1000}
            value={pos}
            onChange={(e) => scrub(Number(e.target.value))}
            aria-label={c.hint || c.title}
            className="ruler absolute inset-0 h-full w-full cursor-grab appearance-none bg-transparent active:cursor-grabbing"
          />
        </div>
        {c.hint && <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.2em] text-smoke">{c.hint} →</span>}
      </div>
    </section>
  );
}
