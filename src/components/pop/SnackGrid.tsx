"use client";

import { FlyLink } from "../FlyLink";
import { useRef, useState, type CSSProperties } from "react";
import type { ProductView } from "@/lib/products";
import { formatVnd } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { useBrand } from "@/site/BrandProvider";
import { ProductPhoto } from "../ProductPhoto";
import { inkOn } from "./color";
import { quickVariant, useAddBag } from "./useAddBag";

type Text = { eyebrow: string; title: string; text: string; added: string };

/** Một thẻ vị: nghiêng theo chuột (CSS biến --rx/--ry), nhấn thì lún, nút + thả gói vào giỏ */
function Card({ p, i, locale, added }: { p: ProductView; i: number; locale: Locale; added: string }) {
  const { base, unit } = useBrand();
  const card = useRef<HTMLDivElement>(null);
  const bag = useRef<HTMLDivElement>(null);
  const addBag = useAddBag();
  const [done, setDone] = useState(false);
  const v = quickVariant(p);
  const fg = inkOn(p.tint);

  const tilt = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !card.current) return;
    const r = card.current.getBoundingClientRect();
    card.current.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
    card.current.style.setProperty("--rx", `${-((e.clientY - r.top) / r.height - 0.5) * 16}deg`);
  };
  const reset = () => {
    card.current?.style.setProperty("--rx", "0deg");
    card.current?.style.setProperty("--ry", "0deg");
  };

  return (
    <div className="[perspective:900px]" style={{ animationDelay: `${i * 0.05}s` }}>
      <div
        ref={card}
        data-fly-card
        onPointerMove={tilt}
        onPointerLeave={reset}
        className="group relative flex aspect-[3/4] flex-col overflow-hidden rounded-[22px] p-4 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)] transition-transform duration-200 ease-out [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] active:scale-[0.97]"
        style={{ backgroundColor: p.tint, color: fg } as CSSProperties}
      >
        <FlyLink slug={p.slug} href={`${base}/products/${p.slug}`} className="relative z-10 font-display text-[clamp(18px,2vw,26px)] font-extrabold uppercase leading-[0.95] tracking-tight">
          {p.name}
        </FlyLink>
        <div ref={bag} className="pointer-events-none absolute inset-x-4 bottom-14 top-[4.6rem] overflow-hidden rounded-2xl shadow-[0_14px_30px_-12px_rgba(0,0,0,0.55)] ring-2 ring-white/70 transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-[-2deg]">
          <ProductPhoto imageId={p.imageId} name={p.name} className="h-full w-full transition-transform duration-500 group-hover:scale-110" />
        </div>
        <div className="relative z-10 mt-auto flex items-end justify-between gap-2">
          <span className="font-mono text-[10px] uppercase leading-4 tracking-[0.12em] opacity-80">
            {v ? `${v.sizeMl} ${unit} · ${formatVnd(v.price, locale)}` : locale === "vi" ? "Hết hàng" : "Sold out"}
          </span>
          <button
            type="button"
            disabled={!v}
            aria-label={`${locale === "vi" ? "Thêm vào giỏ" : "Add to basket"}: ${p.name}`}
            onClick={() => {
              if (addBag(p, bag.current)) {
                setDone(true);
                setTimeout(() => setDone(false), 1400);
              }
            }}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-2xl font-bold leading-none shadow-md transition hover:scale-110 active:scale-90 disabled:opacity-40"
            style={{ background: fg, color: p.tint }}
          >
            {done ? "✓" : "+"}
          </button>
        </div>
        {done && <span role="status" className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 animate-[pop-in_0.3s_ease_both] rounded-full bg-[#17110d] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.15em] text-[#fffaf0]">{added}</span>}
      </div>
    </div>
  );
}

/** BỨC TƯỜNG VỊ: tiêu đề lớn + lưới thẻ vị */
export function SnackGrid({ id, products, c, locale }: { id?: string; products: ProductView[]; c: Text; locale: Locale }) {
  return (
    <section id={id} className="bg-ink py-24 text-ivory md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-6 md:px-10 lg:grid-cols-[1fr_2.4fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          {c.eyebrow && <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-smoke">{c.eyebrow}</p>}
          <h2 className="font-display text-[clamp(52px,7vw,104px)] font-extrabold uppercase leading-[0.88] tracking-tight">{c.title}</h2>
          {c.text && <p className="mt-5 max-w-xs text-[15px] leading-7 text-sand">{c.text}</p>}
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          {products.map((p, i) => <Card key={p.id} p={p} i={i} locale={locale} added={c.added} />)}
        </div>
      </div>
    </section>
  );
}
