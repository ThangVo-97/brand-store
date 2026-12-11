"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useBrand } from "@/site/BrandProvider";

const SEEN_KEY = "pop-intro-seen";
const DURATION = 2600;
/** Ảnh khoai chụp thật đã tách nền (nguồn CC0, xem README) */
const CHIPS_PHOTO = "/assets/snack/chips-pile.png";
/** Các mảng khoai rơi: vị trí cố định theo chỉ số (giống nhau ở server và client) */
const FALL = Array.from({ length: 14 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  // làm tròn: server và trình duyệt in số thực khác nhau → lệch khi hydrate
  const q = (v: number, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
  return { left: q(r(1) * 100), w: Math.round(140 + r(2) * 220), delay: q(r(3) * 1.8), dur: q(2.2 + r(4) * 1.6), rot: Math.round((r(5) - 0.5) * 120) };
});

/**
 * MÀN MỞ ĐẦU: lát khoai 3D rơi, chữ thương hiệu, đếm 0 → 100, rồi màn kéo lên với mép cong.
 * "Mỗi phiên một lần": script ngay sau thẻ ẩn màn này trước khi vẽ nếu đã xem (không nháy).
 * Trong lúc chạy thì tải trước code 3D cho các khối bên dưới.
 */
export function SnackIntro({ loading, skip, frequency }: { loading: string; skip: string; frequency: "session" | "always" }) {
  const { wordmark } = useBrand();
  const [phase, setPhase] = useState<"run" | "leave" | "done">("run");
  const ref = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.style.display === "none" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("done");
      return;
    }
    document.documentElement.style.overflow = "hidden";
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // chậm – nhanh – chậm
      if (num.current) num.current.textContent = String(Math.round(e * 100));
      if (bar.current) bar.current.style.transform = `scaleX(${e})`;
      if (t < 1) raf = requestAnimationFrame(tick);
      else setTimeout(() => setPhase("leave"), 250);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (phase === "run") return;
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    document.documentElement.style.overflow = "";
    if (phase === "leave") {
      const id = setTimeout(() => setPhase("done"), 1000);
      return () => clearTimeout(id);
    }
  }, [phase]);

  if (phase === "done") return null;
  const check = frequency === "session" ? `sessionStorage.getItem("${SEEN_KEY}")||` : "";
  const hideScript = `try{if(${check}matchMedia("(prefers-reduced-motion: reduce)").matches)document.currentScript.previousElementSibling.style.display="none"}catch(e){}`;

  return (
    <>
      <div
        ref={ref}
        suppressHydrationWarning
        role="status"
        aria-label={loading}
        className={`fixed inset-0 z-[70] overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#c4180f,#4f0605)] text-[#fffaf0] transition-[transform,border-radius] duration-1000 ease-[cubic-bezier(.75,0,.2,1)] ${phase === "leave" ? "-translate-y-[110%] rounded-b-[50%_12vh]" : "rounded-b-none"}`}
      >
        {FALL.map((f, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src={CHIPS_PHOTO}
            alt=""
            aria-hidden
            draggable={false}
            className="absolute -top-64 animate-[chip-fall_linear_infinite] drop-shadow-[0_20px_24px_rgba(0,0,0,0.45)]"
            style={{ left: `${f.left}%`, width: `${f.w}px`, marginLeft: `${-Math.round(f.w / 2)}px`, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, "--r": `${f.rot}deg` } as CSSProperties}
          />
        ))}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="animate-[intro-mark_1.1s_cubic-bezier(.2,.9,.2,1)_both] font-display text-[clamp(72px,16vw,220px)] font-extrabold leading-none tracking-tight [text-shadow:0_20px_60px_rgba(0,0,0,0.35)]">
            {wordmark}
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-6 md:p-10">
          <div className="flex-1">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-[#fffaf0]/70">{loading}…</p>
            <span className="block h-[3px] w-full max-w-md overflow-hidden rounded-full bg-[#fffaf0]/20">
              <span ref={bar} className="block h-full origin-left bg-[#ffd23f]" style={{ transform: "scaleX(0)" }} />
            </span>
          </div>
          <span className="font-display text-[clamp(64px,12vw,160px)] font-extrabold leading-[0.8] tabular-nums">
            <span ref={num}>0</span>
          </span>
        </div>
        <button type="button" onClick={() => setPhase("leave")} className="absolute right-5 top-5 rounded-full border-2 border-[#fffaf0]/70 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.2em] transition-colors hover:bg-[#fffaf0] hover:text-[#5a0806] md:right-10 md:top-8">
          {skip} →
        </button>
      </div>
      <script dangerouslySetInnerHTML={{ __html: hideScript }} />
    </>
  );
}
