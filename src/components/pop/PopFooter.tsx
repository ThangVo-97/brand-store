import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { BrandSettings } from "@/site/brand-schema";
import type { NavItem } from "@/site/site";

/** Chân trang kiểu pop: nền đỏ đậm, dòng chữ viền rất to chạy ngang (brand.productLine), các cột link */
export function PopFooter({ locale, t, brand, nav }: { locale: Locale; t: Dictionary; brand: BrandSettings; nav: NavItem[] }) {
  const text = brand[locale];
  const { phone, email, zalo, address } = brand.contact;
  const phrase = `${brand.productLine || brand.name} — `;
  const vi = locale === "vi";
  const col = "flex flex-col gap-2 text-sm";
  const head = "mb-1 font-mono text-[11px] uppercase tracking-[0.2em] text-[#fffaf0]/50";
  const link = "text-[#fffaf0]/85 hover:text-[#ffd23f]";
  return (
    <footer className="relative overflow-hidden bg-[#2a0605] text-[#fffaf0]">
      <div aria-hidden className="flex w-max animate-marquee select-none py-10 [animation-duration:30s]">
        {Array.from({ length: 4 }, (_, i) => (
          <span key={i} className="outline-text whitespace-nowrap pr-6 font-display text-[clamp(80px,16vw,240px)] font-extrabold uppercase leading-none tracking-tight">
            {phrase}
          </span>
        ))}
      </div>
      <div className="mx-auto grid max-w-[1400px] gap-10 px-6 pb-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10">
        <div className="flex flex-col gap-4">
          <span className="font-display text-4xl font-extrabold">{brand.wordmark}</span>
          {text.newsletterText && <p className="max-w-sm text-sm text-[#fffaf0]/70">{text.newsletterText}</p>}
        </div>
        {nav.length > 0 && (
          <div className={col}>
            <p className={head}>{t.footer.explore}</p>
            {nav.map((l) => <Link key={l.href} href={l.href} className={link}>{l.label}</Link>)}
          </div>
        )}
        <div className={col}>
          <p className={head}>{vi ? "Hỗ trợ" : "Help"}</p>
          <a href="#faq" className={link}>{vi ? "Hỏi đáp" : "Q&A"}</a>
          <a href="#newsletter" className={link}>{vi ? "Nhận tin" : "Newsletter"}</a>
        </div>
        {(phone || email || zalo || address) && (
          <div className={col}>
            <p className={head}>{t.footer.contact}</p>
            {phone && <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={link}>{phone}</a>}
            {email && <a href={`mailto:${email}`} className={link}>{email}</a>}
            {zalo && /^https?:\/\//.test(zalo) && <a href={zalo} target="_blank" rel="noopener noreferrer" className={link}>Zalo</a>}
            {address && <span className="text-[#fffaf0]/70">{address}</span>}
          </div>
        )}
      </div>
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-[#fffaf0]/15 px-6 py-6 font-mono text-[11px] uppercase tracking-[0.15em] text-[#fffaf0]/55 md:px-10">
        <span>{text.copyright}</span>
        <a href="#top" className="hover:text-[#ffd23f]">{vi ? "Lên đầu trang ↑" : "Back to top ↑"}</a>
      </div>
    </footer>
  );
}
