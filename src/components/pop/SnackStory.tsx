"use client";

import { useEffect, useRef, useState } from "react";
import type { ProductView } from "@/lib/products";
import { ProductPhoto } from "../ProductPhoto";
import { inkOn, shade } from "./color";
import { scrollProgress } from "./fx";
import { StepFx, asEffect, photoFxClass } from "./step-fx";

type Step = { title: string; text: string; callouts: string[]; effect?: string; image?: string };

/** Tư thế khung ảnh ở từng bước: xoay, phóng, dịch, vùng ảnh phóng to (lặp lại nếu nhiều bước hơn) */
const POSES = [
  { r: -5, s: 1, x: 0, zoom: 1, ox: 50, oy: 50 },
  { r: 4, s: 1.04, x: -2, zoom: 1.25, ox: 30, oy: 40 },
  { r: -2, s: 1.08, x: 2, zoom: 1.8, ox: 60, oy: 55 }, // cận cảnh: mỏng từng lát
  { r: 6, s: 0.98, x: 0, zoom: 1.1, ox: 50, oy: 70 },
];
const SPOTS = [
  { x: -250, y: -150, side: "left" },
  { x: 230, y: -10, side: "right" },
  { x: -230, y: 170, side: "left" },
] as const;

/**
 * BÊN TRONG GÓI: màn hình đứng yên trong lúc cuộn qua các bước.
 * Ảnh vị chính trong khung lớn, mỗi bước đổi tư thế/cận cảnh (chuyển mượt), ảnh các vị khác trôi theo độ sâu.
 * Cuộn chỉ cập nhật style qua ref (không render lại), React chỉ render khi đổi bước.
 */
export function SnackStory({ id, product, others, eyebrow, steps }: { id?: string; product?: ProductView; others: ProductView[]; eyebrow: string; steps: Step[] }) {
  const ref = useRef<HTMLElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const floats = useRef<(HTMLDivElement | null)[]>([]);
  const [k, setK] = useState(0);
  const [moved, setMoved] = useState(false); // đã chuyển bước ít nhất một lần → mới chạy hiệu ứng công đoạn
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else setMoved(true);
  }, [k]);
  const n = steps.length;
  const extras = others.filter((o) => o.id !== product?.id).slice(0, 6);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!ref.current) return;
      const p = scrollProgress(ref.current);
      const pos = p * n;
      const step = Math.min(n - 1, Math.floor(pos));
      setK((cur) => (cur === step ? cur : step));
      bars.current.forEach((b, j) => b && (b.style.transform = `scaleX(${Math.min(1, Math.max(0, pos - j))})`));
      floats.current.forEach((f, j) => f && (f.style.transform = `translateY(${(0.5 - p) * (160 + j * 70)}px) rotate(${(j % 2 ? 1 : -1) * (8 + p * 14)}deg)`));
    };
    const on = () => (raf ||= requestAnimationFrame(update));
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [n]);

  if (!product || n === 0) return null;
  const step = steps[k];
  const pose = POSES[k % POSES.length];
  const effect = asEffect(step.effect ?? "");
  const imageId = step.image || product.imageId; // ảnh riêng của bước (nếu có)
  const bg = product.tint;
  const fg = inkOn(bg);
  const callouts = step.callouts.map((line) => {
    const [t, d] = line.split("|").map((s) => s.trim());
    return { t, d: d ?? "" };
  });
  const SLOTS = [
    { l: "6%", t: "12%", w: 120 },
    { l: "82%", t: "10%", w: 140 },
    { l: "88%", t: "62%", w: 110 },
    { l: "4%", t: "70%", w: 130 },
    { l: "70%", t: "84%", w: 100 },
    { l: "22%", t: "86%", w: 96 },
  ];

  return (
    <section id={id} ref={ref} className="relative" style={{ height: `${n * 100 + 60}vh`, backgroundColor: bg, color: fg }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 45%, ${shade(bg, 0.12)}, ${shade(bg, -0.28)} 75%)` }} />
        {/* ảnh các vị khác trôi theo độ sâu */}
        {extras.map((o, j) => {
          const s = SLOTS[j];
          return (
            <div key={o.id} ref={(el) => void (floats.current[j] = el)} aria-hidden className="absolute hidden overflow-hidden rounded-2xl border-4 border-[#fffaf0]/90 opacity-80 shadow-xl will-change-transform md:block" style={{ left: s.l, top: s.t, width: s.w, height: s.w * 1.2 }}>
              <ProductPhoto imageId={o.imageId} name={o.name} className="h-full w-full" />
            </div>
          );
        })}
        {/* số bước rất to */}
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <span key={k} className="outline-text block animate-[num-in_0.9s_cubic-bezier(.2,.9,.2,1)_both] font-display text-[clamp(260px,52vw,760px)] font-extrabold leading-none opacity-30">
            {String(k + 1).padStart(2, "0")}
          </span>
        </div>

        {/* ảnh vị chính */}
        <div className="absolute inset-0 flex items-center justify-center pb-[34vh] md:pb-0">
          <div
            className="relative aspect-[4/5] h-[46vh] overflow-hidden rounded-[28px] border-[8px] border-[#fffaf0] bg-[#fffaf0] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)] transition-transform duration-[1100ms] ease-[cubic-bezier(.2,.8,.2,1)] md:h-[62vh]"
            style={{ transform: `translateX(${pose.x}vw) rotate(${pose.r}deg) scale(${pose.s})` }}
          >
            <div className="h-full w-full transition-transform duration-[1300ms] ease-[cubic-bezier(.2,.8,.2,1)]" style={{ transform: `scale(${pose.zoom})`, transformOrigin: `${pose.ox}% ${pose.oy}%` }}>
              {/* chuyển bước: ảnh chạy hiệu ứng vào + lớp hiệu ứng công đoạn (dao cắt, dầu sôi, gia vị rơi, ép gói…) */}
              <div key={`ph-${k}`} className={`h-full w-full ${moved ? photoFxClass(effect) : ""}`}>
                <ProductPhoto imageId={imageId} name={product.name} eager className="h-full w-full rounded-[20px] text-[#17110d]" />
              </div>
              {moved && <StepFx key={`fx-${k}`} effect={effect} src={imageId ? `/media/${imageId}` : null} tint={bg} grain={2.4} />}
            </div>
          </div>
        </div>

        {/* chú thích (desktop) */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 hidden md:block">
          {callouts.map((cl, j) => {
            const s = SPOTS[j % SPOTS.length];
            const left = s.side === "left";
            return (
              <div key={`${k}-${j}`} className="absolute flex items-center" style={{ left: s.x, top: s.y, transform: `translate(${left ? "-100%" : "0"}, -50%)`, flexDirection: left ? "row" : "row-reverse" }}>
                <span className="animate-[pop-in_0.45s_ease_both] whitespace-nowrap rounded-lg px-3 py-2 font-mono text-[10px] uppercase leading-4 tracking-[0.14em] text-[#fffaf0] shadow-xl backdrop-blur" style={{ background: `${shade(bg, -0.6)}e6`, animationDelay: `${0.35 + j * 0.12}s` }}>
                  {cl.t}
                  {cl.d && <span className="block normal-case tracking-normal opacity-75">{cl.d}</span>}
                </span>
                <span className="h-px w-16 animate-[line-in_0.4s_ease_both] bg-current" style={{ animationDelay: `${0.25 + j * 0.12}s`, transformOrigin: left ? "right" : "left" }} />
                <span className="relative flex h-4 w-4 items-center justify-center">
                  <span className="absolute h-full w-full animate-ping rounded-full bg-current opacity-40" />
                  <span className="h-2.5 w-2.5 rounded-full bg-current" />
                </span>
              </div>
            );
          })}
        </div>

        {/* chữ */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/35 via-black/10 to-transparent px-6 pb-10 pt-24 md:inset-y-0 md:left-0 md:right-auto md:flex md:w-[40%] md:flex-col md:justify-center md:bg-none md:pl-10 md:pt-0 lg:pl-16">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] opacity-75 md:text-[11px]">
            {eyebrow} · {String(k + 1).padStart(2, "0")}/{String(n).padStart(2, "0")}
          </p>
          <h2 className="font-display text-[clamp(38px,5.2vw,84px)] font-extrabold uppercase leading-[0.9] tracking-tight">
            {step.title.split(/\s+/).map((w, j) => (
              <span key={`${k}-${j}`} className="mr-[0.22em] inline-block overflow-hidden pb-[0.05em] align-top">
                <span className="inline-block animate-[rise-in_0.7s_cubic-bezier(.2,.9,.2,1)_both]" style={{ animationDelay: `${j * 0.05}s` }}>{w}</span>
              </span>
            ))}
          </h2>
          <p key={`p${k}`} className="mt-4 max-w-sm animate-[fade-up_0.7s_0.15s_ease_both] text-[15px] leading-7 opacity-90">{step.text}</p>
        </div>

        {/* tiến độ các bước */}
        <ol className="absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col gap-3 lg:flex lg:right-12" aria-label={eyebrow}>
          {steps.map((s, j) => (
            <li key={j} className={`flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.15em] transition-opacity duration-500 ${j === k ? "opacity-100" : "opacity-45"}`}>
              <span className="h-[2px] w-10 overflow-hidden bg-current/30">
                <span ref={(el) => void (bars.current[j] = el)} className="block h-full origin-left bg-current" style={{ transform: "scaleX(0)" }} />
              </span>
              {s.title}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
