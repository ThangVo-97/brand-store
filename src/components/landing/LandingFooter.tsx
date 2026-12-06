import type { Locale } from "@/lib/i18n/config";
import type { PageBrand } from "@/site/page-brand";
import type { LandingNav } from "./LandingHeader";

/** Chân trang cho landing page có thương hiệu riêng */
export function LandingFooter({ locale, brand, nav }: { locale: Locale; brand: PageBrand; nav: LandingNav[] }) {
  const { phone, email, zalo, address } = brand.contact;
  const copyright = locale === "vi" ? brand.copyrightVi : brand.copyrightEn;
  return (
    <footer className="border-t border-ivory/10 bg-ink">
      <div className="container-x flex flex-col gap-12 pb-10 pt-16">
        <div className="flex flex-wrap justify-between gap-10">
          <div className="flex flex-col gap-4">
            {brand.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/media/${brand.logo}`} alt={brand.wordmark} className="h-10 w-auto max-w-[200px] object-contain" />
            ) : (
              <span className="font-display text-[24px] tracking-[0.2em]">{brand.wordmark}</span>
            )}
          </div>
          <div className="flex flex-wrap gap-14 text-sm">
            {nav.length > 0 && (
              <div className="flex flex-col gap-3">
                {nav.map((l) => <a key={l.href} href={l.href} className="text-sand hover:text-accent-light">{l.label}</a>)}
              </div>
            )}
            {(phone || email || zalo || address) && (
              <address className="flex flex-col gap-3 not-italic">
                {phone && <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="text-sand hover:text-accent-light">{phone}</a>}
                {email && <a href={`mailto:${email}`} className="text-sand hover:text-accent-light">{email}</a>}
                {zalo && /^https?:\/\//.test(zalo) && <a href={zalo} target="_blank" rel="noopener noreferrer" className="text-sand hover:text-accent-light">Zalo</a>}
                {address && <span className="max-w-[280px] text-sand">{address}</span>}
              </address>
            )}
          </div>
        </div>
        {copyright && <div className="border-t border-ivory/10 pt-6 text-xs text-ash">{copyright}</div>}
      </div>
    </footer>
  );
}
