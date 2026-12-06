"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Khung khối hero: gắn `data-ha` (hiệu ứng đã chọn) để CSS trong globals.css chạy,
 * và lo hai hiệu ứng cần JS:
 *  - tilt: ghi --mx/--my (-1…1) theo vị trí con trỏ (chỉ máy có chuột)
 *  - parallax: ghi --p (0…1) theo quãng đã cuộn qua khối
 * Người dùng bật "giảm chuyển động" thì bỏ qua.
 */
export function HeroMotion({ animation, id, className, children }: { animation: string; id?: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || (animation !== "tilt" && animation !== "parallax")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (animation === "tilt") {
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
        el.style.setProperty("--my", ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
      };
      const reset = () => {
        el.style.setProperty("--mx", "0");
        el.style.setProperty("--my", "0");
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", reset);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", reset);
        el.style.removeProperty("--mx");
        el.style.removeProperty("--my");
      };
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--p", Math.min(1, Math.max(0, -r.top / r.height)).toFixed(3));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      el.style.removeProperty("--p");
    };
  }, [animation]);

  return (
    <section ref={ref} id={id} data-ha={animation} className={className}>
      {children}
    </section>
  );
}
