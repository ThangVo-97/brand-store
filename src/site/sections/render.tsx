import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { ProductView } from "@/lib/products";
import { formatVnd } from "@/lib/format";
import { ProductPhoto } from "@/components/ProductPhoto";
import { ProductCard } from "@/components/ProductCard";
import { ScentFinder, type FinderText } from "@/components/ScentFinder";
import { Marquee } from "@/components/Marquee";
import { Reveal } from "@/components/Reveal";
import { Accordion } from "@/components/Accordion";
import { ServiceIcons } from "@/components/icons";
import type { SectionRow } from "../site";
import { getDef, type SectionType } from "./library";
import { withImageFallback } from "./fields";
import type { HeroAnimationValue } from "./hero-animations";
import { HeroMotion } from "@/components/hero/HeroMotion";
import LazyHeroScene from "@/components/three/LazyHeroScene";
import type { HeroVisualValue } from "./hero-visuals";
import type { HeroMotionValue } from "./hero-motions";
import { Fragment, type CSSProperties } from "react";
import { SnackIntro } from "@/components/pop/SnackIntro";
import { SnackHero } from "@/components/pop/SnackHero";
import { FlyLink } from "@/components/FlyLink";
import { SnackStory } from "@/components/pop/SnackStory";
import { SnackBurst } from "@/components/pop/SnackBurst";
import { SnackGrid } from "@/components/pop/SnackGrid";
import { SnackPack } from "@/components/pop/SnackPack";
import { SnackRack } from "@/components/pop/SnackRack";
import { SnackNewsletter } from "@/components/pop/SnackNewsletter";

/**
 * GIAO DIỆN CỦA TỪNG KHỐI TRONG THƯ VIỆN
 * Nội dung đã được kiểm tra theo ./library.ts trước khi tới đây,
 * nên các kiểu dữ liệu bên dưới khớp với các ô nhập khai báo ở đó.
 */
/** base: gốc link của cửa hàng ("/vi" hoặc "/snack/vi"); store: cửa hàng đang hiển thị */
type Ctx = { locale: Locale; base: string; store: { id: string }; t: Dictionary; products: ProductView[] };

/** Các khối cần danh sách sản phẩm (trang chỉ tải sản phẩm khi có khối này) */
export const PRODUCT_SECTIONS = new Set<SectionType>(["collection", "hero", "finder", "services", "snackHero", "snackStory", "snackBurst", "snackGrid", "snackPack", "snackRack"]);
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

/** Tiêu đề tách từng từ để hiệu ứng "chữ hiện từng từ" / "màn che" chạy được (--i = thứ tự từ) */
function Words({ text, from = 0 }: { text: string; from?: number }) {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((w, i) => (
      <Fragment key={i}>
        {i > 0 && " "}
        <span className="ha-wm"><span className="ha-word" style={{ "--i": from + i } as CSSProperties}>{w}</span></span>
      </Fragment>
    ));
}
const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;
/** Thứ tự xuất hiện của từng phần trong hero */
const d = (n: number) => ({ "--d": n }) as CSSProperties;

function HeroTitle({ main, highlight, className }: { main: string; highlight?: string; className: string }) {
  return (
    <h1 className={`ha-item ha-title ${className}`} style={d(1)}>
      <Words text={main} />
      {/* Ô nhập đã bị trim nên tự thêm khoảng trắng giữa hai phần */}
      {highlight && <> <em className="text-accent"><Words text={highlight} from={wordCount(main)} /></em></>}
    </h1>
  );
}

type HeroSettings = { animation: HeroAnimationValue };

function Hero({ c, s, id, ctx }: Props<{ eyebrow: string; titleA: string; titleB: string; text: string; primaryLabel: string; primaryHref: string; secondaryLabel: string; secondaryHref: string }, HeroSettings>) {
  const hero = ctx.products.find((p) => p.shape === "RECT") ?? ctx.products[0];
  return (
    <HeroMotion animation={s.animation} id={id} className="container-x flex flex-wrap items-center gap-16 pb-28 pt-16 md:pt-24">
      <div className="ha-copy flex min-w-0 flex-[1_1_480px] flex-col gap-7">
        {c.eyebrow && <p className="eyebrow ha-item" style={d(0)}>{c.eyebrow}</p>}
        <HeroTitle main={c.titleA} highlight={c.titleB} className="font-display text-[52px] font-normal leading-[1.05] tracking-tight md:text-[76px]" />
        <p className="ha-item max-w-[460px] text-base leading-8 text-sand" style={d(2)}>{c.text}</p>
        {(c.primaryLabel || c.secondaryLabel) && (
          <div className="ha-item mt-2 flex flex-wrap gap-4" style={d(3)}>
            {c.primaryLabel && c.primaryHref && <a href={c.primaryHref} className="btn-primary">{c.primaryLabel}</a>}
            {c.secondaryLabel && c.secondaryHref && <a href={c.secondaryHref} className="btn-ghost">{c.secondaryLabel}</a>}
          </div>
        )}
      </div>
      {hero && (
        <div className="ha-media relative h-[480px] min-w-0 flex-[1_1_380px] md:h-[580px]" style={d(1)}>
          <div
            aria-hidden
            className="absolute inset-0 m-auto h-[460px] w-[460px] max-w-full animate-pulse rounded-full [animation-duration:6s]"
            style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--color-accent) 28%, transparent) 0%, transparent 70%)" }}
          />
          <FlyLink slug={hero.slug} href={`${ctx.base}/products/${hero.slug}`} className="absolute inset-0 m-auto block h-[88%] w-[78%] animate-[bag-float_7s_ease-in-out_infinite] overflow-hidden shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]">
            <ProductPhoto imageId={hero.imageId} name={hero.name} eager className="h-full w-full" />
          </FlyLink>
        </div>
      )}
    </HeroMotion>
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
            <ProductCard key={p.id} product={p} locale={ctx.locale} base={ctx.base} fromLabel={ctx.t.collection.from} />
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

function Faq({ c, s, id }: Props<{ eyebrow: string; title: string; items: { question: string; answer: string }[] }, { tone: Tone; layout: "stack" | "split" }>) {
  const k = tone(s.tone === "light" ? "alt" : s.tone); // Accordion dùng màu chữ của nền tối
  if (s.layout === "split") {
    return (
      <section id={id} className={`border-t ${k.line} ${k.section}`}>
        <div className="mx-auto grid max-w-[1400px] gap-12 px-6 py-24 md:px-10 md:py-32 lg:grid-cols-[1fr_1.3fr]">
          <div>
            {c.eyebrow && <p className={`mb-4 ${k.eyebrow}`}>{c.eyebrow}</p>}
            <h2 className="font-display text-[clamp(72px,11vw,180px)] font-extrabold uppercase leading-[0.85] tracking-tight">{c.title}</h2>
          </div>
          <Accordion items={c.items.map((i) => ({ title: i.question, body: i.answer }))} />
        </div>
      </section>
    );
  }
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

/* ── Khối có ảnh (trang giới thiệu sản phẩm công nghệ…) ───── */

/** Ảnh tải lên; chưa có ảnh → khung giữ chỗ (thấy được khi template chưa điền) */
function Img({ id, alt, className = "", contain = false, eager = false }: { id: string; alt: string; className?: string; contain?: boolean; eager?: boolean }) {
  if (!id) {
    return (
      <div aria-hidden className={`flex items-center justify-center bg-gradient-to-br from-ink-3 to-ink-4 text-xs uppercase tracking-[0.25em] text-ash ${className}`}>
        Ảnh
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/media/${id}`} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" {...(eager ? { fetchPriority: "high" as const } : {})} className={`${contain ? "object-contain" : "object-cover"} ${className}`} />;
}

/** Link ra ngoài mở tab mới */
const ext = (href: string) => (/^https?:\/\//.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});

const COLS: Record<string, string> = { "2": "md:grid-cols-2", "3": "md:grid-cols-2 lg:grid-cols-3", "4": "sm:grid-cols-2 lg:grid-cols-4" };

function Buttons({ c, k }: { c: { primaryLabel?: string; primaryHref?: string; secondaryLabel?: string; secondaryHref?: string }; k: ReturnType<typeof tone> }) {
  if (!(c.primaryLabel && c.primaryHref) && !(c.secondaryLabel && c.secondaryHref)) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-4">
      {c.primaryLabel && c.primaryHref && <a href={c.primaryHref} {...ext(c.primaryHref)} className={k.button}>{c.primaryLabel}</a>}
      {c.secondaryLabel && c.secondaryHref && <a href={c.secondaryHref} {...ext(c.secondaryHref)} className="btn-ghost">{c.secondaryLabel}</a>}
    </div>
  );
}

function Heading({ eyebrow, title, k, center = false, sub }: { eyebrow?: string; title?: string; k: ReturnType<typeof tone>; center?: boolean; sub?: string }) {
  if (!eyebrow && !title && !sub) return null;
  return (
    <Reveal className={`mb-14 flex flex-col gap-4 ${center ? "items-center text-center" : ""}`}>
      {eyebrow && <p className={k.eyebrow}>{eyebrow}</p>}
      {title && <h2 className="heading-xl max-w-[900px]">{title}</h2>}
      {sub && <p className={`max-w-[640px] text-base leading-8 ${k.body}`}>{sub}</p>}
    </Reveal>
  );
}

type HeroImageC = { eyebrow: string; title: string; highlight: string; text: string; image: string; primaryLabel: string; primaryHref: string; secondaryLabel: string; secondaryHref: string };
function HeroImage({ c, s, id }: Props<HeroImageC, HeroSettings & { tone: Tone; layout: "right" | "left" | "background"; visual: HeroVisualValue; motion: HeroMotionValue }>) {
  const k = tone(s.tone);
  const bg = s.layout === "background";
  /** Chuyển động bằng CSS chỉ cho ảnh phẳng; cảnh 3D tự chuyển động */
  const imageMotion = s.visual === "image" ? s.motion : undefined;
  /** Ảnh phẳng hoặc cảnh 3D (thư viện: ./hero-visuals.ts) */
  const visual = (cls: string, contain: boolean) =>
    s.visual === "image" ? (
      <Img id={c.image} alt={c.title} contain={contain} eager className={`ha-img ${cls}`} />
    ) : (
      <div role="img" aria-label={c.title} data-visual={s.visual} data-motion={s.motion} className={cls}>
        <LazyHeroScene scene={s.visual} motion={s.motion} imageId={c.image} className="h-full w-full" />
      </div>
    );
  const heading = (
    <>
      {c.eyebrow && <p className={`${k.eyebrow} ha-item`} style={d(0)}>{c.eyebrow}</p>}
      <HeroTitle main={c.title} highlight={c.highlight} className="font-display text-[48px] font-normal leading-[1.05] tracking-tight md:text-[72px]" />
      {c.text && <p className={`ha-item max-w-[520px] text-base leading-8 ${bg ? "text-ivory/90" : k.body}`} style={d(2)}>{c.text}</p>}
      <div className="ha-item" style={d(3)}><Buttons c={c} k={k} /></div>
    </>
  );
  if (bg) {
    return (
      <HeroMotion animation={s.animation} motion={imageMotion} id={id} className="relative isolate flex min-h-[640px] items-end overflow-hidden md:min-h-[760px]">
        <div className="ha-media ha-bg absolute inset-0 -z-20">
          <div className="ha-frame h-full w-full">
            {visual("h-full w-full", false)}
          </div>
        </div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
        <div className="ha-copy container-x flex flex-col gap-6 pb-24 pt-40 text-ivory">{heading}</div>
      </HeroMotion>
    );
  }
  return (
    <HeroMotion animation={s.animation} motion={imageMotion} id={id} className={`overflow-hidden ${k.section}`}>
      <div className={`container-x flex flex-wrap items-center gap-14 pb-24 pt-16 md:pt-24 ${s.layout === "left" ? "flex-row-reverse" : ""}`}>
        <div className="ha-copy flex min-w-0 flex-[1_1_440px] flex-col gap-6">{heading}</div>
        <div className="ha-media min-w-0 flex-[1_1_440px]" style={d(1.5)}>
          <div className="ha-frame relative isolate">
            {visual(s.visual === "image" ? "aspect-[4/3] w-full" : "aspect-[4/3] min-h-[340px] w-full", true)}
          </div>
        </div>
      </div>
    </HeroMotion>
  );
}

function ImageText({ c, s, id }: Props<{ image: string; eyebrow: string; title: string; text: string; buttonLabel: string; buttonHref: string }, { tone: Tone; imageSide: "left" | "right" }>) {
  const k = tone(s.tone);
  return (
    <section id={id} className={`border-t ${k.line} ${k.section}`}>
      <div className={`container-x flex flex-wrap items-center gap-14 py-24 ${s.imageSide === "right" ? "flex-row-reverse" : ""}`}>
        <Reveal className="min-w-0 flex-[1_1_440px]">
          <Img id={c.image} alt={c.title} className="aspect-[4/3] w-full" />
        </Reveal>
        <Reveal className="flex min-w-0 flex-[1_1_400px] flex-col gap-5">
          {c.eyebrow && <p className={k.eyebrow}>{c.eyebrow}</p>}
          <h2 className="heading-xl">{c.title}</h2>
          {c.text && <p className={`whitespace-pre-line text-base leading-[1.9] ${k.body}`}>{c.text}</p>}
          {c.buttonLabel && c.buttonHref && <a href={c.buttonHref} {...ext(c.buttonHref)} className={`${k.button} mt-2 w-fit`}>{c.buttonLabel}</a>}
        </Reveal>
      </div>
    </section>
  );
}

function Features({ c, s, id }: Props<{ eyebrow: string; title: string; sub: string; items: { image: string; title: string; text: string }[] }, { tone: Tone; columns: string }>) {
  const k = tone(s.tone);
  return (
    <section id={id} className={`border-t ${k.line} ${k.section}`}>
      <div className="container-x py-24">
        <Heading eyebrow={c.eyebrow} title={c.title} sub={c.sub} k={k} center />
        <Reveal stagger={0.08} className={`grid gap-6 ${COLS[s.columns] ?? COLS["3"]}`}>
          {c.items.map((it, i) => (
            <div key={i} className={`flex flex-col gap-4 border p-8 ${k.line}`}>
              {it.image && <Img id={it.image} alt="" contain className="h-14 w-14" />}
              <h3 className="font-display text-[26px] font-medium">{it.title}</h3>
              {it.text && <p className={`text-sm leading-7 ${k.body}`}>{it.text}</p>}
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function Stats({ c, s, id }: Props<{ eyebrow: string; title: string; items: { value: string; label: string }[] }, { tone: Tone }>) {
  const k = tone(s.tone);
  return (
    <section id={id} className={`border-t ${k.line} ${k.section}`}>
      <div className="container-x py-20">
        <Heading eyebrow={c.eyebrow} title={c.title} k={k} center />
        <Reveal stagger={0.1} className="flex flex-wrap justify-center gap-x-16 gap-y-10 text-center">
          {c.items.map((it, i) => (
            <div key={i} className="flex min-w-[160px] flex-col gap-2">
              <span className={`font-display text-[56px] leading-none ${s.tone === "light" ? "text-accent-dark" : "text-accent"}`}>{it.value}</span>
              <span className={`text-xs uppercase tracking-[0.2em] ${k.body}`}>{it.label}</span>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function Specs({ c, s, id }: Props<{ eyebrow: string; title: string; image: string; rows: { label: string; value: string }[] }, { tone: Tone }>) {
  const k = tone(s.tone);
  return (
    <section id={id} className={`border-t ${k.line} ${k.section}`}>
      <div className="container-x py-24">
        <Heading eyebrow={c.eyebrow} title={c.title} k={k} />
        <div className="flex flex-wrap items-start gap-14">
          {c.image && (
            <Reveal className="min-w-0 flex-[1_1_360px]">
              <Img id={c.image} alt={c.title} contain className="aspect-square w-full" />
            </Reveal>
          )}
          <Reveal className="min-w-0 flex-[2_1_480px]">
            <dl className={`border-t ${k.line}`}>
              {c.rows.map((r, i) => (
                <div key={i} className={`grid gap-2 border-b py-4 sm:grid-cols-[220px_1fr] ${k.line}`}>
                  <dt className={`text-sm ${k.body}`}>{r.label}</dt>
                  <dd className="whitespace-pre-line text-[15px]">{r.value || "—"}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

type ShowItem = { image: string; name: string; price: string; text: string; buttonLabel: string; buttonHref: string };
function Showcase({ c, s, id }: Props<{ eyebrow: string; title: string; items: ShowItem[] }, { tone: Tone; columns: string }>) {
  const k = tone(s.tone);
  return (
    <section id={id} className={`border-t ${k.line} ${k.section}`}>
      <div className="container-x py-24">
        <Heading eyebrow={c.eyebrow} title={c.title} k={k} center />
        <Reveal stagger={0.1} className={`grid gap-7 ${COLS[s.columns] ?? COLS["3"]}`}>
          {c.items.map((it, i) => (
            <article key={i} className={`flex flex-col gap-4 border p-6 ${k.line}`}>
              <Img id={it.image} alt={it.name} contain className="aspect-square w-full" />
              <h3 className="font-display text-[28px] font-medium">{it.name}</h3>
              {it.price && <p className={s.tone === "light" ? "text-accent-dark" : "text-accent-light"}>{it.price}</p>}
              {it.text && <p className={`flex-1 whitespace-pre-line text-sm leading-7 ${k.body}`}>{it.text}</p>}
              {it.buttonLabel && it.buttonHref && <a href={it.buttonHref} {...ext(it.buttonHref)} className={`${k.button} mt-auto w-full`}>{it.buttonLabel}</a>}
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function Gallery({ c, s, id }: Props<{ eyebrow: string; title: string; items: { image: string; caption: string }[] }, { tone: Tone; columns: string }>) {
  const k = tone(s.tone);
  return (
    <section id={id} className={`border-t ${k.line} ${k.section}`}>
      <div className="container-x py-24">
        <Heading eyebrow={c.eyebrow} title={c.title} k={k} />
        <Reveal stagger={0.06} className={`grid gap-4 ${COLS[s.columns] ?? COLS["3"]}`}>
          {c.items.map((it, i) => (
            <figure key={i} className="flex flex-col gap-2">
              <Img id={it.image} alt={it.caption} className="aspect-[4/3] w-full" />
              {it.caption && <figcaption className={`text-xs ${k.body}`}>{it.caption}</figcaption>}
            </figure>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ── Khối snack (giao diện pop, src/components/pop) ─────────── */

const featured = (ctx: Ctx, slug?: string) => ctx.products.find((p) => p.slug === slug) ?? ctx.products[0];

function SnackIntroSection({ c, s }: Props<{ loading: string; skip: string }, { frequency: "session" | "always" }>) {
  return <SnackIntro loading={c.loading} skip={c.skip} frequency={s.frequency} />;
}
function SnackHeroSection({ c, s, id, ctx }: Props<{ hint: string; cta: string; autoplayLabel: string }, { autoplay: string }>) {
  return <SnackHero id={id} products={ctx.products} c={c} autoplay={s.autoplay} />;
}
function SnackStorySection({ c, id, ctx }: Props<{ eyebrow: string; product: string; steps: { title: string; text: string; callouts: string[] }[] }>) {
  return <SnackStory id={id} product={featured(ctx, c.product)} others={ctx.products} eyebrow={c.eyebrow} steps={c.steps} />;
}
function SnackBurstSection({ c, id, ctx }: Props<{ title: string; unit: string; caption: string }>) {
  return <SnackBurst id={id} product={featured(ctx)} title={c.title} unit={c.unit} caption={c.caption} />;
}
function SnackGridSection({ c, id, ctx }: Props<{ eyebrow: string; title: string; text: string; added: string }>) {
  return <SnackGrid id={id} products={ctx.products} c={c} locale={ctx.locale} />;
}
function SnackPackSection({ c, id, ctx }: Props<{ eyebrow: string; title: string; highlight: string; hint: string; pick: string; add: string }>) {
  return <SnackPack id={id} products={ctx.products} c={c} locale={ctx.locale} />;
}
function SnackRackSection({ c, id, ctx }: Props<{ eyebrow: string; title: string; hint: string }>) {
  return <SnackRack id={id} products={ctx.products} c={c} locale={ctx.locale} />;
}
function SnackNewsletterSection({ c, id, ctx }: Props<{ title: string; text: string; placeholder: string; success: string }>) {
  return <SnackNewsletter id={id} c={c} locale={ctx.locale} />;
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
  heroImage: HeroImage,
  imageText: ImageText,
  features: Features,
  stats: Stats,
  specs: Specs,
  showcase: Showcase,
  gallery: Gallery,
  snackIntro: SnackIntroSection,
  snackHero: SnackHeroSection,
  snackStory: SnackStorySection,
  snackBurst: SnackBurstSection,
  snackGrid: SnackGridSection,
  snackPack: SnackPackSection,
  snackRack: SnackRackSection,
  snackNewsletter: SnackNewsletterSection,
};

export function LandingSections({ sections, ctx }: { sections: SectionRow[]; ctx: Ctx }) {
  return sections
    .filter((s) => s.enabled)
    .map((s) => {
      const Render = RENDERERS[s.type];
      // Bản tiếng Anh để trống ảnh → dùng ảnh bản tiếng Việt
      const c = ctx.locale === "en" ? withImageFallback(getDef(s.type).fields, s.content.en, s.content.vi) : s.content.vi;
      return <Render key={s.id} c={c} s={s.content.settings} id={s.anchor || undefined} ctx={ctx} />;
    });
}
