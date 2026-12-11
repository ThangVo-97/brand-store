"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { ProductView } from "@/lib/products";
import { useBrand } from "@/site/BrandProvider";
import { ProductPhoto } from "../ProductPhoto";
import { inkOn } from "./color";
import { useRouter } from "next/navigation";
import { FROM_HERO_KEY, FloatingChips, Rise, chipParallax } from "./SnackDetail";

type Text = { hint: string; cta: string; autoplayLabel: string };


/**
 * HERO VÒNG CUNG: ảnh các vị xếp quạt như thẻ ảnh, thẻ giữa lớn nhất.
 * Bấm thẻ bên cạnh → trượt vào giữa; bấm thẻ giữa → gói bay ra thành ảnh tròn rồi chuyển sang trang chi tiết vị
 * (trang đó vẽ ảnh tròn đúng chỗ này, nên trông như cùng một màn – xem SnackDetail).
 * Đổi vị: màu mới lan ra từ giữa thành vòng tròn, tên vị trồi lên. Tự chạy có thanh tiến độ, dừng khi rê chuột.
 */
export function SnackHero({ id, products, c, autoplay }: { id?: string; products: ProductView[]; c: Text; autoplay: string }) {
  const { base, wordmark, unit } = useBrand();
  const n = products.length;
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState(0);
  const [auto, setAuto] = useState(autoplay !== "off");
  const [hold, setHold] = useState(false);
  const [wide, setWide] = useState(true);
  const [zoom, setZoom] = useState(false);
  const swipe = useRef<number | null>(null);
  const seconds = Number(autoplay) || 5;

  useEffect(() => {
    const m = window.matchMedia("(min-width: 768px)");
    const on = () => setWide(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);

  // Vị trí liên tục của cả hàng thẻ (pos trượt dần tới goal, có quán tính) – xem hiệu ứng ở useEffect bên dưới
  const goal = useRef(0);
  const pos = useRef(0);
  const vel = useRef(0);
  const zoomV = useRef(0); // 0 → 1 khi phóng to (có quán tính)
  const zoomVel = useRef(0);
  const zoomTarget = useRef(0);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);

  const current = useRef(0); // vị đang chọn (bản ref: tính quãng trượt ngoài setState, vì React dev gọi hàm cập nhật 2 lần)
  const select = useCallback(
    (k: number) => {
      if (!n) return;
      const cur = current.current;
      const next = ((k % n) + n) % n;
      if (next === cur) return;
      // đi đường ngắn nhất quanh vòng (bấm thẻ bên trái → cả hàng trượt sang phải và ngược lại)
      let d = next - cur;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      goal.current += d;
      current.current = next;
      setPrev(cur);
      setI(next);
    },
    [n],
  );
  const go = useCallback((d: number) => select(i + d), [select, i]);

  useEffect(() => {
    if (!auto || hold || zoom || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => go(1), seconds * 1000);
    return () => clearTimeout(t);
  }, [auto, hold, zoom, n, go, seconds, i]);

  // Phóng to (như video): gói được chọn to lên giữa hero, các gói khác rơi xuống, nền tối dần – nền và gói vẫn là của hero
  const zoomK = useRef(2.4); // gói to gấp bao nhiêu lần khi phóng
  const zoomDy = useRef(0); // dời gói lên/xuống bao nhiêu (vh) để vào giữa màn hình
  const sectionRef = useRef<HTMLElement>(null);
  const setZoomed = useCallback((on: boolean) => {
    if (on) {
      // đưa hero vào trọn màn hình rồi tính cỡ phóng theo khung thẻ hiện tại
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      const el = cards.current[current.current]?.firstElementChild as HTMLElement | undefined;
      const r = el?.getBoundingClientRect();
      if (r) {
        const vh = window.innerHeight;
        const vw = window.innerWidth;
        const top = sectionRef.current?.getBoundingClientRect().top ?? 0;
        const desk = vw >= 768;
        // khi phóng, ảnh thành hình tròn đường kính = bề ngang thẻ → tính theo bề ngang
        zoomK.current = Math.max(1.2, desk ? Math.min(0.64 * vh, 0.38 * vw) / r.width : Math.min(0.42 * vh, 0.7 * vw) / r.width);
        zoomDy.current = (((desk ? 0.52 : 0.33) * vh - (r.top - top + r.height / 2)) / vh) * 100;
      }
    }
    zoomTarget.current = on ? 1 : 0;
    setZoom(on);
  }, []);
  // Mở trang chi tiết: chạy hiệu ứng bay ra (giống lúc phóng to), xong mới chuyển trang
  const router = useRouter();
  const openDetail = useCallback(
    (prod: ProductView) => {
      const href = `${base}/products/${prod.slug}`;
      router.prefetch(href);
      setZoomed(true);
      try {
        sessionStorage.setItem(FROM_HERO_KEY, prod.slug);
      } catch {}
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setTimeout(() => router.push(href), reduced ? 0 : 750);
    },
    [base, router, setZoomed],
  );

  // Thẻ đều nhau, không đè nhau: desktop 7 thẻ, mobile 3 thẻ; thẻ giữa chỉ to hơn một chút
  const shown = Math.min(n, wide ? 7 : 3);
  const gap = wide ? 1.8 : 3; // khoảng hở giữa hai thẻ (vw)
  const BIG = 1.18; // thẻ giữa to hơn bao nhiêu
  const cardW = Math.min(wide ? 14 : 30, (92 - gap * (shown - 1)) / (shown - 1 + BIG)); // bề ngang một thẻ (vw)
  const step = cardW + gap;
  const edge = (shown - 1) / 2; // thẻ xa nhất còn hiện

  /** Kiểu của thẻ k khi cả hàng đang ở vị trí liên tục `at` (o = khoảng cách tới giữa, số thực) */
  const place = useCallback(
    (k: number, at: number, z = 0) => {
      let o = (((k - at) % n) + n) % n;
      if (o >= n / 2) o -= n;
      const a = Math.abs(o);
      const grow = Math.max(0, 1 - a); // 1 ở giữa → 0 khi cách một thẻ
      const zg = z * grow; // độ phóng của gói giữa
      const zo = z * (1 - grow); // các gói khác: rơi xuống khỏi màn hình
      // phóng to: gói dời sang nửa phải (desktop) – bên trái dành cho thông tin vị
      const x = o * step + Math.sign(o) * Math.min(a, 1) * ((cardW * (BIG - 1)) / 2) + zo * o * 3 + zg * (wide ? 16 : 0);
      const y = a * a * (wide ? 1.4 : 2) + zg * zoomDy.current + zo * (70 + a * 8);
      const scale = (1 + (BIG - 1) * grow) * (1 + zg * (zoomK.current - 1)) * (1 - zo * 0.15);
      const opacity = Math.min(1, Math.max(0, edge + 0.7 - a) / 0.7) * (1 - zo * 0.5); // mờ dần ở mép
      return {
        transform: `translate(-50%, -50%) translateX(${x.toFixed(3)}vw) translateY(${y.toFixed(3)}vh) rotate(${(o * 3 * (1 - zg) + zo * o * 14).toFixed(2)}deg) scale(${scale.toFixed(4)})`,
        opacity: opacity.toFixed(3),
        zIndex: String(100 - Math.round(a * 10) + (grow > 0.5 ? 20 : 0)),
        pointerEvents: opacity < 0.2 || (z > 0.5 && grow < 0.5) ? "none" : "auto",
      };
    },
    [n, step, cardW, wide, edge],
  );

  // Vòng lặp chuyển động: pos đuổi theo goal (lò xo tắt dần), ghi thẳng style vào từng thẻ – không render lại React
  useEffect(() => {
    if (!n) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const zTarget = zoomTarget.current;
      if (reduced) {
        pos.current = goal.current;
        zoomV.current = zTarget;
      } else {
        const kz = 120;
        zoomVel.current += (kz * (zTarget - zoomV.current) - 2 * Math.sqrt(kz) * 0.9 * zoomVel.current) * dt;
        zoomV.current += zoomVel.current * dt;
        // lò xo gần tới hạn: nhanh lúc đầu, chậm dần, không nảy quá
        const k = 90;
        const c = 2 * Math.sqrt(k) * 0.95;
        vel.current += (k * (goal.current - pos.current) - c * vel.current) * dt;
        pos.current += vel.current * dt;
      }
      cards.current.forEach((el, idx) => {
        if (!el) return;
        const st = place(idx, pos.current, zoomV.current);
        el.style.transform = st.transform;
        el.style.opacity = st.opacity;
        el.style.zIndex = st.zIndex;
        el.style.pointerEvents = st.pointerEvents;
      });
      const moving = Math.abs(goal.current - pos.current) > 0.0005 || Math.abs(vel.current) > 0.0005 || Math.abs(zTarget - zoomV.current) > 0.001 || Math.abs(zoomVel.current) > 0.001;
      if (moving) raf = requestAnimationFrame(frame);
      else {
        pos.current = goal.current;
        vel.current = 0;
        zoomV.current = zTarget;
        zoomVel.current = 0;
        raf = 0;
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [i, n, place, zoom]);

  if (n === 0) {
    return (
      <section id={id} className="flex min-h-[70vh] items-center justify-center bg-accent px-6 pt-24 text-center text-[#fffaf0]">
        <p className="font-display text-3xl font-extrabold">Chưa có sản phẩm. Thêm sản phẩm trong admin → Sản phẩm.</p>
      </section>
    );
  }

  const p = products[i];
  const fg = inkOn(p.tint);
  const words = p.name.toUpperCase().split(/\s+/);
  const half = Math.ceil(words.length / 2);
  const lines = words.length > 1 ? [words.slice(0, half).join(" "), words.slice(half).join(" ")] : [words[0]];
  return (
    <section
      ref={sectionRef}
      id={id}
      aria-roledescription="carousel"
      aria-label={wordmark}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onPointerMove={chipParallax}
            onKeyDown={(e) => {
        if (zoom) return; // đang phóng to: không đổi vị
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onTouchStart={(e) => (swipe.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (swipe.current === null || zoom) return;
        const dx = e.changedTouches[0].clientX - swipe.current;
        if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
        swipe.current = null;
      }}
      className="relative isolate flex min-h-[100svh] select-none flex-col overflow-hidden"
      style={{ color: fg }}
    >
      {/* nền: màu cũ + màu mới lan ra thành vòng tròn */}
      <div aria-hidden className="absolute inset-0 -z-20" style={{ backgroundColor: products[prev]?.tint ?? p.tint }} />
      <div key={`bg-${i}`} aria-hidden className="absolute inset-0 -z-20 animate-[bg-reveal_0.9s_cubic-bezier(.6,0,.2,1)_both]" style={{ backgroundColor: p.tint }} />
      <div aria-hidden className={`absolute left-1/2 top-[44%] -z-10 aspect-square w-[200vmax] -translate-x-1/2 -translate-y-1/2 animate-[rings_14s_ease-in-out_infinite] bg-[repeating-radial-gradient(circle,rgba(0,0,0,0.075)_0_6vmin,rgba(255,255,255,0.045)_6vmin_12vmin)] transition-opacity duration-700 ${zoom ? "opacity-0" : ""}`} />
      {/* phóng to: nền tối dần thành quầng màu vị, sáng ở giữa sau gói */}
      <div aria-hidden className={`absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_50%,transparent_0%,rgba(0,0,0,0.55)_75%)] transition-opacity duration-700 ${zoom ? "opacity-100" : "opacity-0"}`} />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-black/25 to-transparent" />

      <p className={`relative z-10 px-6 pt-24 text-center font-mono text-[10px] uppercase tracking-[0.25em] transition-opacity duration-500 md:text-[11px] ${zoom ? "opacity-0" : "opacity-75"}`}>{c.hint}</p>

      <FloatingChips />

      {/* quạt ảnh */}
      <div className="relative z-10 min-h-[40svh] flex-1">
        {products.map((prod, k) => {
          const active = k === i;
          const st = place(k, pos.current);
          return (
            // Cùng một loại phần tử cho mọi thẻ (để thẻ trượt chứ không bị thay mới khi đổi vị)
            <Link
              key={prod.id}
              ref={(el) => void (cards.current[k] = el)}
              href={`${base}/products/${prod.slug}`}
              aria-label={active ? `Xem chi tiết ${prod.name}` : prod.name}
              tabIndex={active ? 0 : -1}
              draggable={false}
              onClick={(e) => {
                // bấm thẻ giữa: gói bay ra thành ảnh tròn rồi sang trang chi tiết; thẻ bên cạnh: trượt vào giữa
                e.preventDefault();
                if (zoom) return;
                if (active) openDetail(prod);
                else select(k);
              }}
              className="absolute left-1/2 top-1/2 aspect-[4/5] will-change-transform"
              style={{ width: `${cardW}vw`, transform: st.transform, opacity: Number(st.opacity), zIndex: Number(st.zIndex), pointerEvents: st.pointerEvents as CSSProperties["pointerEvents"] }}
            >
              {/* phóng to: thẻ chữ nhật bo góc → hình tròn (cao 80% = đúng bề ngang), ảnh bên trong đổi góc nhìn theo thuộc tính */}
              <span
                className={`block w-full overflow-hidden border-[6px] border-[#fffaf0] bg-[#fffaf0] shadow-[0_30px_50px_-20px_rgba(0,0,0,0.55)] transition-[height,margin,border-radius,box-shadow] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] ${active ? "animate-[bag-float_5s_ease-in-out_infinite] shadow-[0_40px_70px_-24px_rgba(0,0,0,0.7)]" : ""} ${active && zoom ? "mt-[12.5%] h-[80%] rounded-[50%]" : "mt-0 h-full rounded-[22px]"}`}
              >
                <span className="block h-full w-full">
                  <ProductPhoto imageId={prod.imageId} name={prod.name} eager className={`h-full w-full text-[#17110d] ${active && zoom ? "rounded-[50%]" : "rounded-[16px]"}`} />
                </span>
              </span>
            </Link>
          );
        })}

      </div>

      {/* tên vị */}
      <div className={`relative z-10 mx-auto w-full max-w-[1400px] px-5 pb-5 transition-[opacity,translate] duration-500 md:px-10 md:pb-7 ${zoom ? "pointer-events-none translate-y-10 opacity-0" : ""}`}>
        <div className="text-center" aria-live="polite">
          <h1 className="font-display text-[clamp(40px,min(8vw,11vh),120px)] font-extrabold uppercase leading-[0.86] tracking-tight">
            {lines.map((l, j) => (
              <Rise key={j} k={`${p.id}-${j}`} delay={j * 0.07}>{l}</Rise>
            ))}
          </h1>
          <Rise k={`${p.id}-n`} delay={0.16} className="mt-2">
            <span className="text-sm opacity-85">{p.notes}</span>
          </Rise>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <button type="button" onClick={() => go(-1)} aria-label="Vị trước" className="h-12 w-12 shrink-0 rounded-full border-2 border-current text-lg transition-transform hover:scale-110 active:scale-95">←</button>
          <Link href={`${base}/products/${p.slug}`} className="inline-flex h-12 items-center rounded-full px-6 text-xs font-bold uppercase tracking-[0.15em] shadow-lg transition-transform hover:scale-105" style={{ background: fg, color: p.tint }}>
            {c.cta} →
          </Link>
          <button type="button" onClick={() => go(1)} aria-label="Vị sau" className="h-12 w-12 shrink-0 rounded-full border-2 border-current text-lg transition-transform hover:scale-110 active:scale-95">→</button>
        </div>
        <div className="mt-3 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.2em] opacity-75">
          <span className="tabular-nums">
            <span className="text-base font-bold">{String(i + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}
          </span>
          {autoplay !== "off" && (
            <button type="button" onClick={() => setAuto((v) => !v)} aria-pressed={auto} className="flex items-center gap-2">
              {c.autoplayLabel}
              <span className="relative h-[3px] w-16 overflow-hidden rounded-full bg-current/25">
                {auto && !hold && <span key={`bar-${i}`} className="absolute inset-y-0 left-0 bg-current animate-[bar_linear_both]" style={{ animationDuration: `${seconds}s` }} />}
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
