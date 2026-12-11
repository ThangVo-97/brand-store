"use client";

import { usePathname, useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n/config";
import { useBrand } from "@/site/BrandProvider";
import { switchLocalePath } from "@/site/store-path";

export type LandingNav = { href: string; label: string };

/** Header gọn cho landing page có thương hiệu riêng: logo, menu theo khối của trang, đổi ngôn ngữ, nút kêu gọi */
export function LandingHeader({ locale, wordmark, logo, nav, cta }: { locale: Locale; wordmark: string; logo: string; nav: LandingNav[]; cta: { label: string; href: string } | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const { base } = useBrand();
  const ext = (href: string) => (/^https?:\/\//.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});
  return (
    <header className="sticky top-0 z-40 border-b border-ivory/10 bg-ink/85 backdrop-blur">
      <nav className="container-x flex flex-wrap items-center justify-between gap-5 py-4">
        <a href="#top" className="flex items-center" aria-label={wordmark}>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/media/${logo}`} alt={wordmark} className="h-9 w-auto max-w-[180px] object-contain" />
          ) : (
            <span className="font-display text-[24px] font-medium tracking-[0.2em] text-ivory">{wordmark}</span>
          )}
        </a>
        {nav.length > 0 && (
          <div className="order-3 flex w-full flex-wrap gap-x-7 gap-y-2 text-[13px] uppercase tracking-[0.15em] md:order-none md:w-auto">
            {nav.map((l) => (
              <a key={l.href} href={l.href} className="text-sand hover:text-accent-light">{l.label}</a>
            ))}
          </div>
        )}
        <div className="flex items-center gap-3">
          <div role="group" aria-label="Language" className="flex border border-ivory/25">
            {(["vi", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={l === locale}
                onClick={() => l !== locale && router.push(switchLocalePath(pathname, base, l))}
                className={`h-9 min-w-10 text-xs font-medium uppercase tracking-[0.15em] ${l === locale ? "bg-ivory text-ink" : "text-sand hover:text-ivory"}`}
              >
                {l}
              </button>
            ))}
          </div>
          {cta && <a href={cta.href} {...ext(cta.href)} className="btn-primary min-h-10 px-5 text-xs">{cta.label}</a>}
        </div>
      </nav>
    </header>
  );
}
