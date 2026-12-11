"use client";

import { useRef, useState } from "react";
import type { ProductView } from "@/lib/products";
import { formatVnd } from "@/lib/format";
import { fill } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { useCart } from "@/lib/cart-store";
import { useBrand } from "@/site/BrandProvider";
import { ProductPhoto } from "../ProductPhoto";
import { crunch, flyToCart } from "./fx";
import { lineOf, quickVariant } from "./useAddBag";

type Text = { eyebrow: string; title: string; highlight: string; hint: string; pick: string; add: string };

/** Vị trí các ô trong khay tròn (theo số gói của combo) */
function slotPos(k: number, n: number) {
  if (n === 1) return { x: 50, y: 50 };
  const a = -Math.PI / 2 + (k / n) * Math.PI * 2;
  return { x: 50 + Math.cos(a) * 26, y: 52 + Math.sin(a) * 24 };
}

/**
 * COMBO TỰ CHỌN: kéo (chuột) hoặc bấm gói để bỏ vào khay; bấm × để bỏ ra.
 * Đủ `bundle.qty` gói → thêm cả combo vào giỏ (các dòng cùng mã combo). Server tính giảm giá lại.
 */
export function SnackPack({ id, products, c, locale }: { id?: string; products: ProductView[]; c: Text; locale: Locale }) {
  const { bundle } = useBrand();
  const { addPack } = useCart();
  const [tray, setTray] = useState<ProductView[]>([]);
  const [over, setOver] = useState(false);
  const [flash, setFlash] = useState(false);
  const trayRef = useRef<HTMLDivElement>(null);
  const n = bundle.qty;
  const available = products.filter((p) => quickVariant(p));
  const full = tray.length >= n;
  const price = tray.reduce((s, p) => s + (quickVariant(p)?.price ?? 0), 0);
  const fullPrice = full ? price : 0;
  const final = Math.max(0, fullPrice - bundle.discount);

  const put = (p: ProductView) => {
    if (tray.length >= n || !quickVariant(p)) return;
    setTray((t) => [...t, p]);
    crunch();
  };
  const addToCart = () => {
    if (!full) return;
    const pack = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    addPack(tray.map((p) => lineOf(p, quickVariant(p)!, 1, pack)));
    flyToCart(trayRef.current);
    crunch();
    setTray([]);
    setFlash(true);
    setTimeout(() => setFlash(false), 1600);
  };
  const highlight = c.highlight && bundle.discount > 0 ? fill(c.highlight, { amount: formatVnd(bundle.discount, locale) }) : "";

  return (
    <section id={id} className="bg-[#17110d] py-24 text-[#fffaf0] md:py-32">
      <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-6 md:px-10 lg:grid-cols-2">
        <div>
          {c.eyebrow && <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-[#fffaf0]/60">{c.eyebrow}</p>}
          <h2 className="font-display text-[clamp(52px,7vw,104px)] font-extrabold uppercase leading-[0.88] tracking-tight">
            {fill(c.title, { n })}
            {highlight && <span className="outline-text mt-1 block">{highlight}</span>}
          </h2>
          <ul className="mt-10 grid grid-cols-4 gap-3 sm:grid-cols-5" aria-label={c.hint}>
            {products.map((p) => {
              const ok = Boolean(quickVariant(p));
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    draggable={ok && !full}
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", p.id)}
                    onClick={() => put(p)}
                    disabled={!ok || full}
                    aria-label={`${p.name}${ok ? "" : locale === "vi" ? " (hết hàng)" : " (sold out)"}`}
                    className="group flex w-full flex-col items-center gap-1 rounded-xl p-2 transition hover:bg-[#fffaf0]/10 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <span className="block aspect-square w-full overflow-hidden rounded-xl ring-2 transition-transform group-hover:-translate-y-1 group-hover:rotate-[-3deg] group-active:scale-90" style={{ ["--tw-ring-color" as string]: p.tint }}>
                      <ProductPhoto imageId={p.imageId} name={p.name} className="h-full w-full" />
                    </span>
                    <span className="line-clamp-2 text-center font-mono text-[9px] uppercase leading-3 tracking-[0.08em] text-[#fffaf0]/70">{p.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col items-center gap-6">
          <div
            ref={trayRef}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              const p = available.find((x) => x.id === e.dataTransfer.getData("text/plain"));
              if (p) put(p);
            }}
            className={`relative aspect-square w-full max-w-[520px] rounded-full bg-[radial-gradient(circle_at_50%_40%,#1f6b3f,#0d3320_70%)] shadow-[inset_0_0_80px_rgba(0,0,0,0.6)] transition ${over ? "scale-[1.03] ring-4 ring-[#ffd23f]" : ""} ${flash ? "animate-[bag-pop_0.5s_ease]" : ""}`}
          >
            {Array.from({ length: n }, (_, k) => {
              const { x, y } = slotPos(k, n);
              const p = tray[k];
              return (
                <div key={k} className="absolute h-[28%] w-[28%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
                  {p ? (
                    <div className="relative h-full w-full animate-[drop-in_0.45s_cubic-bezier(.2,1.4,.4,1)_both]">
                      <span className="block h-full w-full overflow-hidden rounded-2xl shadow-[0_14px_24px_rgba(0,0,0,0.5)] ring-4" style={{ ["--tw-ring-color" as string]: p.tint }}>
                        <ProductPhoto imageId={p.imageId} name={p.name} className="h-full w-full" />
                      </span>
                      <button type="button" onClick={() => setTray((t) => t.filter((_, j) => j !== k))} aria-label={`${locale === "vi" ? "Bỏ ra" : "Remove"}: ${p.name}`} className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#fffaf0] text-sm font-bold text-[#17110d] shadow">
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-2xl border-2 border-dashed border-[#fffaf0]/35 font-display text-3xl font-extrabold text-[#fffaf0]/35">{k + 1}</div>
                  )}
                </div>
              );
            })}
            {tray.length === 0 && <p className="absolute inset-x-10 bottom-[12%] text-center font-mono text-[10px] uppercase tracking-[0.2em] text-[#fffaf0]/60">{c.hint}</p>}
          </div>

          <button
            type="button"
            onClick={addToCart}
            disabled={!full}
            className="flex min-h-14 items-center gap-3 rounded-full bg-[#fffaf0] px-8 text-sm font-bold uppercase tracking-[0.12em] text-[#17110d] shadow-lg transition hover:scale-105 disabled:bg-[#fffaf0]/15 disabled:text-[#fffaf0]/70 disabled:hover:scale-100"
          >
            {full ? c.add : fill(c.pick, { n: n - tray.length })}
            {full && (
              <span className="font-mono text-xs tracking-normal">
                {bundle.discount > 0 && <s className="mr-2 opacity-50">{formatVnd(fullPrice, locale)}</s>}
                {formatVnd(final, locale)}
              </span>
            )}
          </button>
          <p role="status" className="h-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[#ffd23f]">
            {flash ? (locale === "vi" ? "Combo đã vào giỏ!" : "Bundle added!") : ""}
          </p>
        </div>
      </div>
    </section>
  );
}
