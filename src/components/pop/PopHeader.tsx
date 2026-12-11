"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { BrandSettings } from "@/site/brand-schema";
import type { NavItem } from "@/site/site";
import { useBrand } from "@/site/BrandProvider";
import { switchLocalePath } from "@/site/store-path";
import { cartTotals, useCart } from "@/lib/cart-store";
import { BagIcon } from "../icons";
import { setSound, useSound } from "./fx";

/** Header kiểu pop: các viên tròn nổi (logo, âm thanh, giỏ, menu) + menu thả xuống gọn dưới nút menu */
export function PopHeader({ locale, t, brand, nav }: { locale: Locale; t: Dictionary["nav"]; brand: BrandSettings; nav: NavItem[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { base, bundle } = useBrand();
  const { lines } = useCart();
  const sound = useSound();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => setOpen(false), [pathname]);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    // bấm ra ngoài menu → đóng
    const onDown = (e: PointerEvent) => !menuRef.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);
  const count = mounted ? cartTotals(lines, bundle).count : 0;
  const pill = "flex h-11 items-center gap-2 rounded-full border border-black/10 bg-white/80 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#17110d] shadow-sm backdrop-blur transition hover:bg-white";
  const vi = locale === "vi";

  const switchTo = (next: Locale) => {
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; samesite=lax`;
    router.push(switchLocalePath(pathname, base, next));
  };

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-4 md:px-8">
        <nav className="pointer-events-auto mx-auto flex max-w-[1400px] items-center justify-between gap-3">
          <Link href={base} aria-label={brand.name} className="flex h-14 min-w-14 items-center justify-center rounded-full border-[3px] border-[#17110d] bg-[#ffd23f] px-4 font-display text-lg font-extrabold tracking-tight text-[#17110d] shadow-md transition hover:-rotate-6">
            {brand.wordmark}
          </Link>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setSound(!sound)} aria-pressed={sound} className={pill}>
              <span aria-hidden className="flex items-end gap-[2px]">
                {[6, 10, 7, 12].map((h, i) => (
                  <span key={i} className={`w-[3px] rounded-full bg-current ${sound ? "animate-[eq_0.8s_ease-in-out_infinite]" : ""}`} style={{ height: sound ? h : 3, animationDelay: `${i * 0.12}s` }} />
                ))}
              </span>
              <span className="hidden sm:inline">{vi ? "Âm thanh" : "Sound"}</span> {sound ? "ON" : "OFF"}
            </button>
            <Link href={`${base}/cart`} aria-label={t.cart} className={pill} data-cart-target>
              <BagIcon />
              <span className="min-w-4 text-center">{String(count).padStart(2, "0")}</span>
            </Link>
            {/* menu thả xuống: thẻ nhỏ ngay dưới nút, không che cả màn hình */}
            <div ref={menuRef} className="relative">
              <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Menu" aria-expanded={open} aria-haspopup="menu" className={`${pill} w-11 justify-center px-0`}>
                {open ? (
                  <span aria-hidden className="text-base leading-none">✕</span>
                ) : (
                  <span aria-hidden className="flex flex-col gap-[5px]"><span className="h-[2px] w-4 bg-current" /><span className="h-[2px] w-4 bg-current" /></span>
                )}
              </button>
              {open && (
                <div role="menu" aria-label="Menu" className="absolute right-0 top-full mt-2 w-64 origin-top-right animate-[pop-in_0.25s_ease_both] overflow-hidden rounded-3xl border border-black/10 bg-[#fffaf0] p-2 text-[#17110d] shadow-[0_24px_50px_-20px_rgba(0,0,0,0.45)]">
                  <ul className="flex flex-col">
                    {[{ href: base, label: vi ? "Trang chủ" : "Home" }, { href: `${base}/products`, label: vi ? "Tất cả vị" : "All flavors" }, ...nav, { href: `${base}/cart`, label: t.cart }].map((l) => {
                      const here = l.href === pathname;
                      return (
                        <li key={l.href}>
                          <Link role="menuitem" href={l.href} onClick={() => setOpen(false)} className={`flex items-center justify-between rounded-2xl px-4 py-2.5 font-display text-base font-extrabold uppercase tracking-tight transition hover:bg-accent hover:text-[#fffaf0] ${here ? "bg-black/5" : ""}`}>
                            {l.label}
                            <span aria-hidden className="text-sm opacity-50">→</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-1 flex gap-2 border-t border-black/10 px-2 pb-1 pt-3">
                    {(["vi", "en"] as const).map((l) => (
                      <button key={l} type="button" aria-pressed={l === locale} onClick={() => switchTo(l)} className={`h-9 min-w-12 rounded-full border-2 border-[#17110d] text-xs font-bold uppercase ${l === locale ? "bg-[#17110d] text-[#fffaf0]" : ""}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
