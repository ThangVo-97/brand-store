"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Khung khối hero: gắn `data-ha` (hiệu ứng xuất hiện) và `data-hm` (chuyển động của ảnh phẳng)
 * để CSS trong globals.css chạy, và lo hai chuyển động cần JS:
 *  - pointer: ghi --mx/--my (-1…1) theo vị trí con trỏ (chỉ máy có chuột)
 *  - scroll: ghi --p (0…1) theo quãng đã cuộn qua khối
 * Cảnh 3D tự lo chuyển động nên không truyền `motion`. Người dùng bật "giảm chuyển động" thì bỏ qua.
 */
export function HeroMotion({ animation, motion, id, className, children }: { animation: string; motion?: string; id?: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || (motion !== "pointer" && motion !== "scroll")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (motion === "pointer") {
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
  }, [motion]);

  return (
    <section ref={ref} id={id} data-ha={animation} data-hm={motion} className={className}>
      {children}
    </section>
  );
}
