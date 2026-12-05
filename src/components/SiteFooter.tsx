import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { BrandSettings } from "@/site/brand-schema";
import type { NavItem } from "@/site/site";
import { Newsletter } from "./Newsletter";

export function SiteFooter({ locale, t, brand, nav }: { locale: Locale; t: Dictionary; brand: BrandSettings; nav: NavItem[] }) {
  const text = brand[locale];
  const { phone, email, zalo, address } = brand.contact;
  const hasContact = Boolean(phone || email || zalo || address);
  return (
    <footer className="border-t border-ivory/10 bg-ink">
      <div className="container-x flex flex-col gap-16 pb-10 pt-20">
        <div className="flex flex-wrap justify-between gap-12">
          <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
            <span className="font-display text-[26px] tracking-[0.25em]">{brand.wordmark}</span>
            {text.newsletterText && <p className="max-w-[360px] text-sm leading-7 text-smoke">{text.newsletterText}</p>}
            <Newsletter t={t.newsletter} locale={locale} />
          </div>
          <div className="flex flex-wrap gap-16 text-sm">
            {nav.length > 0 && (
              <div className="flex flex-col gap-3.5">
                <span className="text-xs uppercase tracking-[0.25em] text-ash">{t.footer.explore}</span>
                {nav.map((l) => (
                  <Link key={l.href} href={l.href} className="text-sand hover:text-accent-light">{l.label}</Link>
                ))}
              </div>
            )}
            {hasContact && (
              <address className="flex flex-col gap-3.5 not-italic">
                <span className="text-xs uppercase tracking-[0.25em] text-ash">{t.footer.contact}</span>
                {phone && <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="text-sand hover:text-accent-light">{phone}</a>}
                {email && <a href={`mailto:${email}`} className="text-sand hover:text-accent-light">{email}</a>}
                {zalo && /^https?:\/\//.test(zalo) && <a href={zalo} target="_blank" rel="noopener noreferrer" className="text-sand hover:text-accent-light">Zalo</a>}
                {address && <span className="max-w-[260px] text-sand">{address}</span>}
              </address>
            )}
          </div>
        </div>
        {text.copyright && <div className="border-t border-ivory/10 pt-7 text-xs text-ash">{text.copyright}</div>}
      </div>
    </footer>
  );
}
