"use client";

import { useEffect, useMemo, useRef } from "react";
import type { ProductView } from "@/lib/products";
import { ProductPhoto } from "../ProductPhoto";
import { scrollProgress } from "./fx";

const COLS = 6;
const ROWS = 7;
const rnd = (i: number, n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * ẢNH VỠ TUNG: phần "dính" cao 280vh. Ảnh vị rung mạnh dần rồi vỡ thành COLS×ROWS mảnh bay toả ra,
 * kèm chớp sáng, tiêu đề và bộ đếm. Tiến độ cuộn được làm mượt (quán tính) trong vòng lặp rAF,
 * chỉ chạy khi khối đang hiện trên màn hình.
 */
export function SnackBurst({ id, product, title, unit, caption }: { id?: string; product?: ProductView; title: string; unit: string; caption: string }) {
  const ref = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const tiles = useRef<(HTMLDivElement | null)[]>([]);
  const counter = useRef<HTMLSpanElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const dirs = useMemo(
    () =>
      Array.from({ length: COLS * ROWS }, (_, i) => {
        const cx = (i % COLS) + 0.5 - COLS / 2;
        const cy = Math.floor(i / COLS) + 0.5 - ROWS / 2;
        const a = Math.atan2(cy, cx) + (rnd(i, 1) - 0.5) * 0.8;
        const d = 0.6 + rnd(i, 2) * 0.9;
        return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: (rnd(i, 3) - 0.5) * 540, s: 0.5 + rnd(i, 4) * 0.9 };
      }),
    [],
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = false;
    let p = 0;
    const tick = (t: number) => {
      raf = 0;
      const target = reduced ? 0.75 : scrollProgress(el);
      p += (target - p) * 0.12; // quán tính
      const pre = clamp01(p / 0.35);
      const boom = clamp01((p - 0.35) / 0.6);
      const e = 1 - Math.pow(1 - boom, 3);
      const shake = Math.pow(pre, 3) * (1 - boom);
      if (frame.current) {
        frame.current.style.transform = `translate(${Math.sin(t / 21) * 9 * shake}px, ${Math.sin(t / 17) * 7 * shake}px) rotate(${Math.sin(t / 19) * 4 * shake + (1 - pre) * -4}deg) scale(${0.86 + pre * 0.18})`;
      }
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      tiles.current.forEach((tile, i) => {
        if (!tile) return;
        const d = dirs[i];
        tile.style.transform = boom > 0 ? `translate(${d.x * e * vw * 0.6}px, ${d.y * e * vh * 0.6 + boom * boom * 80}px) rotate(${d.r * e}deg) scale(${1 + (d.s - 1) * e})` : "none";
        tile.style.opacity = String(1 - Math.max(0, boom - 0.7) * 2.5);
      });
      if (counter.current) counter.current.textContent = (boom * 118 + Math.sin(boom * 25) * 2 * boom).toFixed(1);
      if (heading.current) {
        const v = clamp01((boom - 0.2) * 2.2);
        heading.current.style.opacity = String(v);
        heading.current.style.transform = `translateY(${(1 - v) * 40}px) scale(${0.94 + v * 0.06})`;
      }
      if (flash.current) flash.current.style.opacity = String(Math.max(0, 1 - Math.abs(p - 0.37) * 18) * 0.6);
      if (visible && (Math.abs(target - p) > 0.0005 || shake > 0.01)) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (visible && !raf) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      kick();
    });
    io.observe(el);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [dirs]);

  const src = product?.imageId ? `/media/${product.imageId}` : null;

  return (
    <section id={id} ref={ref} className="relative h-[280vh] bg-[#3a0504] text-[#fffaf0]">
      <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#b3170f,#3a0504_75%)]">
        {product && (
          <div ref={frame} className="relative aspect-square h-[min(50vh,86vw)] will-change-transform">
            {src ? (
              Array.from({ length: COLS * ROWS }, (_, i) => {
                const c = i % COLS;
                const r = Math.floor(i / COLS);
                return (
                  <div
                    key={i}
                    ref={(el) => void (tiles.current[i] = el)}
                    aria-hidden
                    className="absolute will-change-transform"
                    style={{
                      left: `${(c / COLS) * 100}%`,
                      top: `${(r / ROWS) * 100}%`,
                      width: `${100 / COLS + 0.3}%`,
                      height: `${100 / ROWS + 0.3}%`,
                      backgroundImage: `url(${src})`,
                      backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                      backgroundPosition: `${(c / (COLS - 1)) * 100}% ${(r / (ROWS - 1)) * 100}%`,
                      boxShadow: "0 10px 24px -10px rgba(0,0,0,0.5)",
                    }}
                  />
                );
              })
            ) : (
              <ProductPhoto imageId={null} name={product.name} className="h-full w-full rounded-3xl" />
            )}
            <span className="sr-only">{product.name}</span>
          </div>
        )}
        <div ref={flash} aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,#fff3c4,transparent_60%)] opacity-0" />
        <h2 ref={heading} className="pointer-events-none absolute inset-x-0 top-[13vh] px-6 text-center font-display text-[clamp(44px,8vw,128px)] font-extrabold uppercase leading-[0.88] tracking-tight opacity-0 [text-shadow:0_10px_40px_rgba(0,0,0,0.35)]">
          {title}
        </h2>
        <div className="pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center gap-1 text-center md:bottom-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#fffaf0]/75">
            <span ref={counter} className="mr-2 inline-block min-w-[3.2ch] text-right font-display text-4xl font-extrabold tabular-nums tracking-normal text-[#fffaf0]">0.0</span>
            {unit}
          </p>
          {caption && <p className="max-w-md px-6 text-xs text-[#fffaf0]/60">{caption}</p>}
        </div>
      </div>
    </section>
  );
}
