import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { ProductView } from "@/lib/products";
import { formatVnd, mlToOz } from "@/lib/format";
import LazyBottleCanvas from "@/components/three/LazyBottleCanvas";
import { ProductCard } from "@/components/ProductCard";
import { ScentFinder, type FinderText } from "@/components/ScentFinder";
import { Marquee } from "@/components/Marquee";
import { Reveal } from "@/components/Reveal";
import { Accordion } from "@/components/Accordion";
import { RotateIcon, ServiceIcons } from "@/components/icons";
import type { SectionRow } from "../site";
import type { SectionType } from "./library";

/**
 * GIAO DIỆN CỦA TỪNG KHỐI TRONG THƯ VIỆN
 * Nội dung đã được kiểm tra theo ./library.ts trước khi tới đây,
 * nên các kiểu dữ liệu bên dưới khớp với các ô nhập khai báo ở đó.
 */
type Ctx = { locale: Locale; t: Dictionary; products: ProductView[] };
type Props<C, S = Record<string, never>> = { c: C; s: S; id?: string; ctx: Ctx };
type Tone = "dark" | "alt" | "light";
type Item = { title: string; text: string };

function tone(t: Tone | undefined) {
  if (t === "light")
    return { section: "bg-ivory text-ink-3", eyebrow: "text-xs uppercase tracking-[0.3em] text-accent-dark", body: "text-umber", line: "border-ink-3/15", cell: "bg-ivory hover:bg-sand/40", button: "btn-primary bg-ink-3 text-ivory hover:bg-accent-dark" };
  return {
    section: t === "alt" ? "bg-ink-2" : "",
    eyebrow: "eyebrow",
    body: "text-sand",
    line: "border-ivory/10",
    cell: t === "alt" ? "bg-ink-2 hover:bg-ink-3" : "bg-ink hover:bg-ink-2",
    button: "btn-primary",
  };
}

function Hero({ c, id, ctx }: Props<{ eyebrow: string; titleA: string; titleB: string; text: string; primaryLabel: string; primaryHref: string; secondaryLabel: string; secondaryHref: string }>) {
  const hero = ctx.products.find((p) => p.shape === "RECT") ?? ctx.products[0];
  return (
    <section id={id} className="container-x flex flex-wrap items-center gap-16 pb-28 pt-16 md:pt-24">
      <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-7">
        {c.eyebrow && <p className="eyebrow animate-fade-up [animation-delay:150ms]">{c.eyebrow}</p>}
        <h1 className="animate-fade-up font-display text-[52px] font-normal leading-[1.05] tracking-tight [animation-delay:350ms] md:text-[76px]">
          {c.titleA}
          {/* Ô nhập đã bị trim nên tự thêm khoảng trắng giữa hai phần */}
          {c.titleB && <> <em className="text-accent">{c.titleB}</em></>}
        </h1>
        <p className="max-w-[460px] animate-fade-up text-base leading-8 text-sand [animation-delay:600ms]">{c.text}</p>
        {(c.primaryLabel || c.secondaryLabel) && (
          <div className="mt-2 flex animate-fade-up flex-wrap gap-4 [animation-delay:850ms]">
            {c.primaryLabel && c.primaryHref && <a href={c.primaryHref} className="btn-primary">{c.primaryLabel}</a>}
            {c.secondaryLabel && c.secondaryHref && <a href={c.secondaryHref} className="btn-ghost">{c.secondaryLabel}</a>}
          </div>
        )}
      </div>
      {hero && (
        <div className="relative h-[480px] min-w-0 flex-[1_1_380px] md:h-[580px]">
          <div
            aria-hidden
            className="absolute inset-0 m-auto h-[460px] w-[460px] max-w-full animate-pulse rounded-full [animation-duration:6s]"
            style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--color-accent) 28%, transparent) 0%, transparent 70%)" }}
          />
          <LazyBottleCanvas mode="hero" shape={hero.shape} tint={hero.tint} name={hero.name} sizeLabel={`50 ml · ${mlToOz(50)}`} className="!absolute inset-0" />
          <p className="pointer-events-none absolute inset-x-0 bottom-2 flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.25em] text-smoke">
            <RotateIcon /> {ctx.t.hero.dragHint}
          </p>
        </div>
      )}
    </section>
  );
}

function MarqueeSection({ c, id }: Props<{ items: string[] }>) {
  if (c.items.length === 0) return null;
  return <div id={id}><Marquee items={c.items} /></div>;
}

function Collection({ c, s, id, ctx }: Props<{ eyebrow: string; title: string }, { tone: Tone }>) {
  const k = tone(s.tone);
  return (
    <section id={id} className={`border-t ${k.line} ${k.section}`}>
      <div className="container-x py-28">
        <Reveal className="mb-16 flex flex-col gap-4">
          {c.eyebrow && <p className={k.eyebrow}>{c.eyebrow}</p>}
          <h2 className="heading-xl">{c.title}</h2>
        </Reveal>
        <Reveal stagger={0.12} className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-7">
          {ctx.products.map((p) => (
            <ProductCard key={p.id} product={p} locale={ctx.locale} fromLabel={ctx.t.collection.from} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function Finder({ c, id, ctx }: Props<Omit<FinderText, "result" | "emptyTitle" | "emptyText">>) {
  return (
    <section id={id} className="border-t border-ivory/10">
      <div className="container-x py-28">
        <ScentFinder
          t={{ ...c, ...ctx.t.finder }}
          locale={ctx.locale}
          products={ctx.products.map((p) => ({ slug: p.slug, name: p.name, notes: p.notes, description: p.tagline, mood: p.mood }))}
        />
      </div>
    </section>
  );
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

function Story({ c, s, id }: Props<{ eyebrow: string; title: string; text: string; steps: Item[] }, { tone: Tone }>) {
  const k = tone(s.tone);
  return (
    <section id={id} className={`border-t ${k.line} ${k.section}`}>
      <div className="container-x flex flex-wrap gap-[72px] py-28">
        <Reveal className="flex min-w-0 flex-[1_1_420px] flex-col gap-6">
          {c.eyebrow && <p className={k.eyebrow}>{c.eyebrow}</p>}
          <h2 className="heading-xl">{c.title}</h2>
          <p className={`whitespace-pre-line text-base leading-[1.9] ${k.body}`}>{c.text}</p>
        </Reveal>
        <Reveal stagger={0.15} className={`flex min-w-0 flex-[1_1_460px] flex-col border-b ${k.line}`}>
          {c.steps.map((step, i) => (
            <div key={i} className={`flex gap-7 border-t py-7 ${k.line}`}>
              <span className={`w-12 shrink-0 font-display text-[34px] ${s.tone === "light" ? "text-accent-dark" : "text-accent"}`}>{ROMAN[i]}</span>
              <div className="flex flex-col gap-2">
                <h3 className="font-display text-[26px] font-medium">{step.title}</h3>
                {step.text && <p className={`text-sm leading-7 ${k.body}`}>{step.text}</p>}
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function Services({ c, s, id, ctx }: Props<{ eyebrow: string; title: string; items: Item[] }, { tone: Tone; showPrice: "yes" | "no" }>) {
  const k = tone(s.tone);
  const minPrice = ctx.products.length ? Math.min(...ctx.products.map((p) => p.minPrice)) : null;
  return (
    <section id={id} className={`border-t ${k.line} ${k.section}`}>
      <div className="container-x py-28">
        <Reveal className="mb-14 flex flex-col items-center gap-4 text-center">
          {c.eyebrow && <p className={k.eyebrow}>{c.eyebrow}</p>}
          <h2 className="heading-xl">{c.title}</h2>
        </Reveal>
        <Reveal stagger={0.1} className={`grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-px border ${k.line} ${s.tone === "light" ? "bg-ink-3/15" : "bg-ivory/10"}`}>
          {c.items.map((item, i) => {
            const Icon = ServiceIcons[i % ServiceIcons.length];
            return (
              <div key={i} className={`flex flex-col gap-3.5 px-8 py-10 transition-colors ${k.cell}`}>
                <Icon className={s.tone === "light" ? "text-accent-dark" : "text-accent-light"} />
                <h3 className="font-display text-[26px] font-medium">{item.title}</h3>
                {item.text && <p className={`text-sm leading-7 ${k.body}`}>{item.text}</p>}
              </div>
            );
          })}
        </Reveal>
        {s.showPrice === "yes" && minPrice !== null && Number.isFinite(minPrice) && (
          <p className={`mt-10 text-center text-xs ${k.body}`}>
            {ctx.locale === "vi" ? "Giá từ" : "Prices from"} {formatVnd(minPrice, ctx.locale)}
          </p>
        )}
      </div>
    </section>
  );
}

function TextSection({ c, s, id }: Props<{ eyebrow: string; title: string; text: string }, { tone: Tone; align: "left" | "center" }>) {
  const k = tone(s.tone);
  const center = s.align === "center";
  return (
    <section id={id} className={`border-t ${k.line} ${k.section}`}>
      <Reveal className={`container-x flex flex-col gap-6 py-28 ${center ? "items-center text-center" : ""}`}>
        {c.eyebrow && <p className={k.eyebrow}>{c.eyebrow}</p>}
        <h2 className="heading-xl max-w-[900px]">{c.title}</h2>
        <p className={`max-w-[760px] whitespace-pre-line text-base leading-[1.9] ${k.body}`}>{c.text}</p>
      </Reveal>
    </section>
  );
}

function Cta({ c, s, id }: Props<{ title: string; text: string; buttonLabel: string; buttonHref: string }, { tone: Tone }>) {
  const k = tone(s.tone);
  return (
    <section id={id} className={`border-t ${k.line} ${k.section}`}>
      <Reveal className="container-x flex flex-wrap items-center justify-between gap-10 py-20">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-4">
          <h2 className="heading-xl">{c.title}</h2>
          {c.text && <p className={`max-w-[640px] whitespace-pre-line text-base leading-8 ${k.body}`}>{c.text}</p>}
        </div>
        <a href={c.buttonHref} className={k.button}>{c.buttonLabel}</a>
      </Reveal>
    </section>
  );
}

function Faq({ c, s, id }: Props<{ eyebrow: string; title: string; items: { question: string; answer: string }[] }, { tone: Tone }>) {
  const k = tone(s.tone === "light" ? "alt" : s.tone); // Accordion dùng màu chữ của nền tối
  return (
    <section id={id} className={`border-t ${k.line} ${k.section}`}>
      <div className="mx-auto max-w-[880px] px-5 py-28 md:px-10">
        <div className="mb-10 flex flex-col items-center gap-4 text-center">
          {c.eyebrow && <p className={k.eyebrow}>{c.eyebrow}</p>}
          <h2 className="heading-xl">{c.title}</h2>
        </div>
        <Accordion items={c.items.map((i) => ({ title: i.question, body: i.answer }))} />
      </div>
    </section>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const RENDERERS: Record<SectionType, (p: Props<any, any>) => React.ReactNode> = {
  hero: Hero,
  marquee: MarqueeSection,
  collection: Collection,
  finder: Finder,
  story: Story,
  services: Services,
  text: TextSection,
  cta: Cta,
  faq: Faq,
};

export function LandingSections({ sections, ctx }: { sections: SectionRow[]; ctx: Ctx }) {
  return sections
    .filter((s) => s.enabled)
    .map((s) => {
      const Render = RENDERERS[s.type];
      return <Render key={s.id} c={s.content[ctx.locale]} s={s.content.settings} id={s.anchor || undefined} ctx={ctx} />;
    });
}
