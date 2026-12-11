"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { CIRCLE_BORDER, FLY_OVERLAY_ID, FROM_HERO_KEY, circleRect } from "./pop/detail-shared";

/**
 * Link tới trang chi tiết sản phẩm có hiệu ứng "bay": ảnh sản phẩm trong thẻ bay ra thành ảnh tròn
 * đúng chỗ ảnh tròn của trang chi tiết, rồi mới chuyển trang (trang chi tiết gỡ lớp bay khi đã vẽ xong).
 * Ảnh lấy từ <img> trong link, hoặc trong khối cha có data-fly-card.
 */
export function FlyLink({ slug, onClick, ...props }: ComponentProps<typeof Link> & { slug: string }) {
  const router = useRouter();
  return (
    <Link
      {...props}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const href = typeof props.href === "string" ? props.href : null;
        const img = (e.currentTarget.querySelector("img") ?? e.currentTarget.closest("[data-fly-card]")?.querySelector("img")) as HTMLImageElement | null;
        if (!href || !img || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        e.preventDefault();
        router.prefetch(href);
        flyTo(img, href, slug, router.push);
      }}
    />
  );
}

/** Bay ảnh tới vị trí ảnh tròn của trang chi tiết rồi chuyển trang (dùng chung với hero snack) */
export function flyTo(img: HTMLImageElement, href: string, slug: string, push: (href: string) => void) {
  document.getElementById(FLY_OVERLAY_ID)?.remove();
  const from = img.getBoundingClientRect();
  const to = circleRect();
  const box = document.createElement("div");
  box.id = FLY_OVERLAY_ID;
  Object.assign(box.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    zIndex: "60",
    overflow: "hidden",
    pointerEvents: "none",
    background: "#fffaf0",
    boxShadow: "0 40px 70px -24px rgba(0,0,0,0.7)",
    borderStyle: "solid",
    borderColor: "#fffaf0",
    borderWidth: "0px",
    borderRadius: getComputedStyle(img).borderRadius || "0px",
  } as CSSStyleDeclaration);
  const clone = document.createElement("img");
  clone.src = img.currentSrc || img.src;
  clone.alt = "";
  Object.assign(clone.style, { width: "100%", height: "100%", objectFit: "cover", display: "block" });
  box.appendChild(clone);
  // nền mờ dần phía sau để trang cũ lùi lại
  const veil = document.createElement("div");
  veil.id = `${FLY_OVERLAY_ID}-veil`;
  Object.assign(veil.style, { position: "fixed", inset: "0", zIndex: "59", background: "rgba(0,0,0,0.35)", opacity: "0", pointerEvents: "none" });
  document.body.append(veil, box);
  try {
    sessionStorage.setItem(FROM_HERO_KEY, slug);
  } catch {}
  const ease = "cubic-bezier(.65,0,.2,1)";
  veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 650, easing: ease, fill: "forwards" });
  box
    .animate(
      [
        {},
        { left: `${to.left}px`, top: `${to.top}px`, width: `${to.size}px`, height: `${to.size}px`, borderRadius: "50%", borderWidth: `${CIRCLE_BORDER}px` },
      ],
      { duration: 700, easing: ease, fill: "forwards" },
    )
    .finished.then(() => push(href))
    .catch(() => push(href));
  // lưới an toàn: trang chi tiết không gỡ (lỗi, mạng chậm quá) → tự gỡ
  setTimeout(() => {
    box.remove();
    veil.remove();
  }, 6000);
}
