"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import type { ProductView } from "@/lib/products";
import { useBrand } from "@/site/BrandProvider";
import { useCart } from "@/lib/cart-store";
import { formatVnd } from "@/lib/format";
import { ProductPhoto } from "../ProductPhoto";
import { inkOn } from "./color";
import { crunch, flyToCart } from "./fx";
import { lineOf } from "./useAddBag";
import type { DetailStep } from "@/site/detail-fields";
import { CIRCLE, CIRCLE_BORDER, FLY_OVERLAY_ID, FROM_HERO_KEY } from "./detail-shared";
import { ICONS, POSES, StepFx, asEffect, photoFxClass, type Effect } from "./step-fx";

/** Một thuộc tính / công đoạn (sửa trong admin: Giao diện → Trang chi tiết sản phẩm) */
export type HeroStep = DetailStep;

export { CIRCLE, FROM_HERO_KEY } from "./detail-shared";

/** Lát khoai lơ lửng ở các góc (ảnh khoai thật đã tách nền): vị trí, cỡ, độ sâu (mờ + trôi theo chuột) */
export const CHIPS = [
  { src: "/assets/snack/chip-1.png", l: "4%", t: "18%", w: 120, r: -24, d: 0.9, blur: 0, dur: 7 },
  { src: "/assets/snack/chip-2.png", l: "86%", t: "14%", w: 92, r: 30, d: 1.4, blur: 1.5, dur: 9 },
  { src: "/assets/snack/chip-2.png", l: "2%", t: "68%", w: 80, r: 150, d: 1.8, blur: 2.5, dur: 8 },
  { src: "/assets/snack/chip-1.png", l: "88%", t: "62%", w: 130, r: 200, d: 0.7, blur: 0, dur: 10 },
  { src: "/assets/snack/chip-1.png", l: "24%", t: "9%", w: 56, r: 80, d: 2.2, blur: 3, dur: 11 },
];

export function FloatingChips() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {CHIPS.map((ch, j) => (
        <span key={j} className="absolute block transition-transform duration-700 ease-out" style={{ left: ch.l, top: ch.t, width: ch.w, transform: `translate(calc(var(--px, 0) * ${-14 * ch.d}px), calc(var(--py, 0) * ${-10 * ch.d}px))` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ch.src}
            alt=""
            draggable={false}
            className="block w-full animate-[chip-float_ease-in-out_infinite] drop-shadow-[0_18px_18px_rgba(0,0,0,0.35)]"
            style={{ animationDuration: `${ch.dur}s`, animationDelay: `${-j * 1.7}s`, filter: ch.blur ? `blur(${ch.blur}px)` : undefined, "--r": `${ch.r}deg` } as CSSProperties}
          />
        </span>
      ))}
    </div>
  );
}

/** Lát khoai trôi theo chuột: gắn vào onPointerMove của khối chứa */
export function chipParallax(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  el.style.setProperty("--px", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
  el.style.setProperty("--py", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
}

/** Dòng chữ trồi lên từ sau đường che (đổi `k` là chạy lại) */
export function Rise({ k, children, delay = 0, className = "" }: { k: string; children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <span className={`block overflow-hidden pb-[0.06em] ${className}`}>
      <span key={k} className="block animate-[rise-in_0.75s_cubic-bezier(.2,.9,.2,1)_both]" style={{ animationDelay: `${delay}s` }}>
        {children}
      </span>
    </span>
  );
}

/** Điền {name}, {notes}, {description}, {top}, {heart}, {base} của sản phẩm đang xem */
function fill(t: string, p: ProductView) {
  return t
    .replaceAll("{name}", p.name)
    .replaceAll("{notes}", p.notes)
    .replaceAll("{description}", p.description || p.tagline)
    .replaceAll("{top}", p.pyramid.top)
    .replaceAll("{heart}", p.pyramid.heart)
    .replaceAll("{base}", p.pyramid.base);
}
/** Thuộc tính dùng tầng hương mà sản phẩm chưa nhập → ẩn */
function usable(x: DetailStep, p: ProductView) {
  const all = `${x.label}${x.value}${x.title}${x.text}`;
  return (["top", "heart", "base"] as const).every((k) => !all.includes(`{${k}}`) || p.pyramid[k].trim() !== "");
}
const pad = (v: number) => String(v).padStart(2, "0");

/**
 * TRANG CHI TIẾT SẢN PHẨM (màn đầu, mọi cửa hàng): bố cục như video – trái là thông tin, phải là ảnh tròn + các nút thuộc tính xếp vòng cung.
 * Bấm gói ở hero: gói bay ra đúng chỗ ảnh tròn rồi chuyển sang trang này, nên trông như cùng một màn.
 * Mỗi thuộc tính một công đoạn (khoai → cắt → chiên → rắc vị → đóng gói) có hiệu ứng riêng khi chuyển tới.
 */
export function SnackDetail({ product: p, index, count, steps, backHref, cta }: { product: ProductView; index: number; count: number; steps: HeroStep[]; backHref: string; cta?: string }) {
  const { unit, base, catalog } = useBrand();
  const snack = catalog === "SNACK";
  const word = snack ? "Vị" : "Mùi";
  steps = steps.filter((x) => usable(x, p));
  const router = useRouter();
  const { add } = useCart();
  const fg = inkOn(p.tint);
  const [chap, setChap] = useState(0);
  const [moved, setMoved] = useState(false); // đã đổi thuộc tính → mới chạy hiệu ứng công đoạn
  const [shown, setShown] = useState(false); // chữ + nút hiện dần sau khi vào trang
  // tới từ hero: ảnh hiện ngay đúng chỗ (nối tiếp hiệu ứng bay); vào thẳng trang: ảnh bật lên. Chờ đọc xong mới hiện để không nháy
  const [intro, setIntro] = useState<"wait" | "fly" | "pop">("wait");
  const [wide, setWide] = useState(true);
  const [vid, setVid] = useState<string | null>(null);

  useEffect(() => {
    try {
      const fly = sessionStorage.getItem(FROM_HERO_KEY) === p.slug;
      // xoá sau một nhịp (React dev chạy effect 2 lần: xoá ngay thì lần 2 tưởng là vào thẳng trang)
      setTimeout(() => sessionStorage.removeItem(FROM_HERO_KEY), 1000);
      setIntro(fly ? "fly" : "pop");
      // ảnh tròn thật đã vẽ đúng chỗ → gỡ lớp ảnh bay (nếu tới từ thẻ sản phẩm)
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          document.getElementById(FLY_OVERLAY_ID)?.remove();
          document.getElementById(`${FLY_OVERLAY_ID}-veil`)?.remove();
        }),
      );
    } catch {
      setIntro("pop");
    }
    const m = window.matchMedia("(min-width: 768px)");
    const on = () => setWide(m.matches);
    on();
    m.addEventListener("change", on);
    const t = requestAnimationFrame(() => setShown(true));
    return () => {
      cancelAnimationFrame(t);
      m.removeEventListener("change", on);
    };
  }, [p.slug]);

  // Quay lại: về đúng trang trước nếu tới từ trong web, không thì về danh sách vị
  const back = useCallback(() => {
    let inSite = false;
    try {
      inSite = !!document.referrer && new URL(document.referrer).origin === location.origin;
    } catch {}
    if (inSite && window.history.length > 1) router.back();
    else router.push(backHref);
  }, [router, backHref]);

  const n = steps.length;
  const go = useCallback(
    (j: number) => {
      if (!n) return;
      setMoved(true);
      setChap(((j % n) + n) % n);
    },
    [n],
  );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") back();
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        go(chap + (e.key === "ArrowDown" ? 1 : -1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back, go, chap]);

  const chapters = steps.map((x) => ({ ...x, effect: asEffect(x.effect), label: fill(x.label, p), value: fill(x.value, p), title: fill(x.title, p), text: fill(x.text, p) }));
  const ch = chapters[chap] ?? { label: "", value: "", title: p.name, text: p.description, effect: "flavor" as Effect, image: "" };
  const pose = POSES[ch.effect];
  const image = ch.image || p.imageId;
  const sizes = [...p.variants].sort((x, y) => x.sizeMl - y.sizeMl);
  const chosen = sizes.find((x) => x.id === vid) ?? sizes.find((x) => x.stock > 0) ?? sizes[0];
  const addChosen = (from: Element) => {
    if (!chosen || chosen.stock <= 0) return;
    add(lineOf(p, chosen));
    flyToCart(from);
    crunch();
  };
  const words = ch.title.toUpperCase().split(/\s+/);
  const half = Math.ceil(words.length / 2);
  const lines = words.length > 3 || (words.length > 1 && ch.title.length > 14) ? [words.slice(0, half).join(" "), words.slice(half).join(" ")] : [words.join(" ")];

  const C = wide ? CIRCLE.desk : CIRCLE.mob;
  const R = `(${C.d} / 2 + ${wide ? 52 : 8}px)`; // bán kính cung nút
  const spread = Math.min(wide ? 14 : 22, (wide ? 80 : 120) / Math.max(1, n - 1));
  const enter = (d: number) => ({ transitionDelay: shown ? `${d}s` : "0s" });

  return (
    <section onPointerMove={chipParallax} className="relative isolate min-h-[100svh] select-none overflow-hidden" style={{ backgroundColor: p.tint, color: fg }} aria-label={p.name}>
      {/* nền giống hero lúc phóng to: quầng tối ở mép, sáng giữa */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_50%,transparent_0%,rgba(0,0,0,0.55)_75%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-black/25 to-transparent" />
      {snack ? <FloatingChips /> : <div aria-hidden className="pointer-events-none absolute left-[66%] top-1/2 -z-10 aspect-square w-[90vmax] -translate-x-1/2 -translate-y-1/2 animate-[rings_14s_ease-in-out_infinite] bg-[repeating-radial-gradient(circle,rgba(255,255,255,0.05)_0_5vmin,transparent_5vmin_10vmin)]" />}

      {/* số thuộc tính rất to, viền rỗng, sau ảnh tròn */}
      <span aria-hidden className="pointer-events-none absolute z-[5] -translate-x-1/2 -translate-y-1/2 opacity-40" style={{ left: C.cx, top: C.cy }}>
        <span key={`num-${chap}`} className="outline-text block animate-[num-in_0.9s_cubic-bezier(.2,.9,.2,1)_both] font-display font-extrabold leading-none max-md:text-[62vw] md:text-[34vw]">
          {pad(chap + 1)}
        </span>
      </span>

      {/* ảnh tròn (cùng chỗ, cùng cỡ với gói của hero lúc phóng to) */}
      <div className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 ${intro === "wait" ? "opacity-0" : intro === "pop" ? "animate-[pop-in_0.7s_cubic-bezier(.2,.9,.2,1)_both]" : ""}`} style={{ left: C.cx, top: C.cy, width: C.d, height: C.d }}>
        {/* viền 16px ≈ viền 6px của thẻ hero sau khi phóng */}
        <div style={{ borderWidth: CIRCLE_BORDER }} className="h-full w-full animate-[bag-float_5s_ease-in-out_infinite] overflow-hidden rounded-full border-[#fffaf0] bg-[#fffaf0] shadow-[0_40px_70px_-24px_rgba(0,0,0,0.7)]">
          <div className="relative h-full w-full">
            <div className="h-full w-full transition-transform duration-[1100ms] ease-[cubic-bezier(.2,.8,.2,1)]" style={{ transform: `rotate(${pose.r}deg) scale(${pose.s})`, transformOrigin: `${pose.ox}% ${pose.oy}%` }}>
              <div key={`ph-${chap}`} className={`h-full w-full ${moved ? photoFxClass(ch.effect) : ""}`}>
                <ProductPhoto imageId={image} name={p.name} eager className="h-full w-full rounded-full text-[#17110d]" />
              </div>
              {moved && <StepFx key={`fx-${chap}`} effect={ch.effect} src={image ? `/media/${image}` : null} tint={p.tint} />}
            </div>
          </div>
        </div>
      </div>

      {/* nút quay lại */}
      <button
        type="button"
        onClick={back}
        className={`absolute left-5 top-[5.5rem] z-30 flex items-center gap-2 rounded-full border-2 border-current px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] transition-[opacity,translate,background-color] duration-500 hover:bg-current/15 md:left-[5vw] md:top-28 ${shown ? "opacity-100" : "-translate-x-4 opacity-0"}`}
        style={enter(0.15)}
      >
        <span aria-hidden className="text-base leading-none">←</span> Quay lại
      </button>

      {/* thông tin thuộc tính đang chọn: cột trái (desktop) / thẻ phía dưới (mobile) */}
      <div
        aria-live="polite"
        className={`absolute z-30 transition-[opacity,translate] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] max-md:inset-x-4 max-md:bottom-4 max-md:rounded-[24px] max-md:bg-[#fffaf0] max-md:p-5 max-md:text-[#17110d] max-md:shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] md:left-[5vw] md:top-1/2 md:w-[36vw] md:max-w-[540px] md:-translate-y-1/2 ${shown ? "opacity-100" : "opacity-0 max-md:translate-y-6 md:-translate-x-6"}`}
        style={enter(0.25)}
      >
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em]">
          <span className="border border-current px-1.5 py-0.5">{pad(chap + 1)}</span>
          <span className="relative h-px w-28 bg-current/30">
            <span className="absolute inset-y-0 left-0 bg-current transition-[width] duration-700" style={{ width: `${n ? ((chap + 1) / n) * 100 : 100}%` }} />
          </span>
          <span className="opacity-60">{pad(Math.max(n, 1))}</span>
        </div>
        <p key={`l-${chap}`} className="mt-5 animate-[fade-up_0.6s_ease_both] font-mono text-[10px] uppercase tracking-[0.25em] opacity-75 max-md:mt-3">
          — {word} {pad(index + 1)}/{pad(count)} · {p.name} — {ch.label}
        </p>
        <h1 className="mt-2 font-display text-[clamp(34px,5.2vw,88px)] font-extrabold uppercase leading-[0.88] tracking-tight">
          {lines.map((l, j) => (
            <Rise key={j} k={`t-${chap}-${j}`} delay={j * 0.06}>{l}</Rise>
          ))}
        </h1>
        <p key={`t-${chap}`} className="mt-4 max-w-md animate-[fade-up_0.7s_0.12s_ease_both] text-sm leading-6 opacity-85 max-md:mt-2 max-md:line-clamp-3">{ch.text}</p>
        <div className="mt-5 flex flex-wrap items-center gap-2 max-md:mt-3">
          {sizes.map((v) => {
            const on = chosen?.id === v.id;
            return (
              <button
                key={v.id}
                type="button"
                disabled={v.stock <= 0}
                onClick={() => setVid(v.id)}
                className={`rounded-full border-2 px-4 py-2 text-xs font-bold transition disabled:opacity-40 ${on ? "border-current bg-current" : "border-current/30 hover:border-current"}`}
              >
                <span className={on ? "text-[var(--sz-on)]" : ""} style={{ "--sz-on": p.tint } as CSSProperties}>
                  {v.sizeMl} {unit} · {v.stock <= 0 ? "Hết hàng" : formatVnd(v.price)}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4 max-md:mt-3">
          <button type="button" onClick={(e) => addChosen(e.currentTarget)} className="inline-flex h-12 items-center rounded-full bg-current px-6 text-xs font-bold uppercase tracking-[0.12em] transition hover:scale-105">
            <span style={{ color: p.tint }}>Thêm vào giỏ · {chosen ? formatVnd(chosen.price) : ""}</span>
          </button>
          <Link href="#chi-tiet" className="text-xs font-bold uppercase tracking-[0.12em] underline underline-offset-4">
            {cta ?? "Xem thêm"} ↓
          </Link>
        </div>
      </div>

      {/* nút thuộc tính xếp theo vòng cung ôm mép phải ảnh tròn; vào trang thì xoè ra từ giữa cung */}
      {n > 0 && (
        <div role="tablist" aria-label="Thuộc tính" className="pointer-events-none absolute inset-0 z-30">
          <span
            aria-hidden
            className={`absolute rounded-full border border-dashed border-current transition-opacity duration-700 ${shown ? "opacity-25" : "opacity-0"}`}
            style={{ left: C.cx, top: C.cy, width: `calc(2 * ${R})`, height: `calc(2 * ${R})`, transform: "translate(-50%, -50%)", maskImage: "linear-gradient(90deg, transparent 72%, #000 86%)", WebkitMaskImage: "linear-gradient(90deg, transparent 72%, #000 86%)" }}
          />
          {chapters.map((x, j) => {
            const on = j === chap;
            const deg = shown ? (j - (n - 1) / 2) * spread : 0;
            const rad = (deg * Math.PI) / 180;
            return (
              <div
                key={j}
                className={`pointer-events-auto group absolute flex -translate-x-1/2 -translate-y-1/2 items-center transition-[left,top,opacity] duration-700 ease-[cubic-bezier(.2,.9,.2,1)] ${shown ? "opacity-100" : "opacity-0"}`}
                style={{ left: `calc(${C.cx} + ${Math.cos(rad).toFixed(4)} * ${R})`, top: `calc(${C.cy} + ${Math.sin(rad).toFixed(4)} * ${R})`, transitionDelay: shown ? `${0.3 + j * 0.05}s` : "0s" }}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-label={`${x.label}: ${x.value}`}
                  onClick={() => j !== chap && go(j)}
                  className={`flex items-center justify-center rounded-full border-2 border-current transition-all duration-300 hover:scale-110 ${on ? "h-12 w-12 bg-current md:h-14 md:w-14" : "h-10 w-10 backdrop-blur-sm md:h-11 md:w-11"}`}
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={on ? { color: p.tint } : undefined}>
                    {ICONS[x.effect]}
                  </svg>
                </button>
                <span className={`pointer-events-none absolute left-full ml-3 hidden whitespace-nowrap font-mono text-[10px] uppercase leading-4 tracking-[0.15em] transition-opacity duration-300 md:block ${on ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                  {pad(j + 1)} {x.label}
                  <span className="block normal-case tracking-normal opacity-75">{x.value}</span>
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* chữ nhỏ góc dưới */}
      <div aria-hidden className={`pointer-events-none absolute inset-x-[3vw] bottom-5 z-20 hidden items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] transition-opacity duration-500 md:flex ${shown ? "opacity-70" : "opacity-0"}`}>
        <span>Esc để quay lại · ↑↓ đổi thuộc tính</span>
        <span>
          <Link href={snack ? `${base}/products` : `${base}#collection`} className="pointer-events-auto hover:underline">{snack ? "Tất cả vị" : "Bộ sưu tập"}</Link> · {ch.label} — {ch.value}
        </span>
      </div>
    </section>
  );
}
