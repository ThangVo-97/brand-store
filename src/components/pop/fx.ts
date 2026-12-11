"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

/* ── Âm thanh "giòn" (tự tổng hợp bằng WebAudio, mặc định tắt) ───────────── */

const SOUND_KEY = "pop-sound";
const listeners = new Set<() => void>();
let ctx: AudioContext | null = null;

function soundOn() {
  try {
    return localStorage.getItem(SOUND_KEY) === "on";
  } catch {
    return false;
  }
}

export function setSound(on: boolean) {
  try {
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {}
  listeners.forEach((l) => l());
  if (on) crunch();
}

/** Bật/tắt âm thanh (đồng bộ giữa các component) */
export function useSound() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    soundOn,
    () => false,
  );
}

/** Tiếng "rộp" ngắn: vài xung nhiễu lọc cao tần, nối nhau như cắn lát khoai */
export function crunch() {
  if (!soundOn()) return;
  try {
    ctx ??= new AudioContext();
    const now = ctx.currentTime;
    for (let k = 0; k < 4; k++) {
      const len = Math.floor(ctx.sampleRate * (0.03 + Math.random() * 0.04));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1800 + Math.random() * 2600;
      filter.Q.value = 0.9;
      const gain = ctx.createGain();
      gain.gain.value = 0.35;
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start(now + k * (0.045 + Math.random() * 0.03));
    }
  } catch {}
}

/* ── Gói bay vào giỏ ─────────────────────────────────────────────────────── */

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Nhân bản phần tử (ảnh gói) và cho bay tới icon giỏ hàng ([data-cart-target]) */
export function flyToCart(from: Element | null) {
  const target = document.querySelector("[data-cart-target]");
  if (!target) return;
  const bump = () => target.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" });
  if (!from || reduced()) return void bump();
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const clone = from.cloneNode(true) as HTMLElement;
  Object.assign(clone.style, {
    position: "fixed",
    left: `${a.left}px`,
    top: `${a.top}px`,
    width: `${a.width}px`,
    height: `${a.height}px`,
    margin: "0",
    zIndex: "100",
    pointerEvents: "none",
    opacity: "1",
  });
  document.body.appendChild(clone);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const anim = clone.animate(
    [
      { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy - 120}px) scale(0.6) rotate(-25deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.12) rotate(-60deg)`, opacity: 0.4 },
    ],
    { duration: 750, easing: "cubic-bezier(.5,0,.6,1)" },
  );
  anim.onfinish = () => {
    clone.remove();
    bump();
  };
}

/** Tiến độ cuộn qua một phần tử cao (0 → 1 khi đi hết phần "dính") */
export function scrollProgress(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const total = r.height - window.innerHeight;
  return total <= 0 ? 0 : Math.min(1, Math.max(0, -r.top / total));
}

export { reduced as prefersReducedMotion };

/** Theo dõi tiến độ cuộn của phần tử (rAF, chỉ cập nhật khi đổi) */
export function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => ref.current && setP(scrollProgress(ref.current)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref]);
  return p;
}
