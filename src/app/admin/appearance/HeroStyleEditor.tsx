"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import LazyHeroScene from "@/components/three/LazyHeroScene";
import { getDef, type SectionType } from "@/site/sections/library";
import type { HeroSceneName } from "@/site/sections/hero-visuals";
import type { HeroMotionValue } from "@/site/sections/hero-motions";
import type { Field } from "@/site/sections/fields";

/**
 * KHỐI "ANIMATION" CỦA HERO
 * Gộp hình bên phải + chuyển động hình + hiệu ứng chữ thành một khối, có một khung xem trước
 * cả hero thu nhỏ (dùng đúng class ha-* / data-hm như trang thật, cảnh 3D thật).
 * Dùng ở: sửa khối (trang tự do, template) và màn Hình & chữ của trang dùng template.
 */
type Style = Record<string, string>;
type SelectField = Extract<Field, { kind: "select" }>;

const d = (n: number) => ({ "--d": n }) as CSSProperties;
const w = (i: number) => ({ "--i": i }) as CSSProperties;

/** Hình minh hoạ nhỏ cho từng loại hình bên phải */
const ICONS: Record<string, ReactNode> = {
  image: (<><rect x="14" y="8" width="52" height="40" rx="2" /><path d="M14 40l14-12 10 8 10-10 18 14" /><circle cx="52" cy="18" r="4" /></>),
  phone: (<><rect x="30" y="4" width="22" height="48" rx="5" transform="rotate(-10 41 28)" /><path d="M36 11h8" transform="rotate(-10 41 28)" /></>),
  laptop: (<><path d="M22 10h36v26H22z" /><path d="M14 44h52l-6-8H20z" /></>),
  card: (<><circle cx="18" cy="14" r="5" /><circle cx="64" cy="44" r="7" /><rect x="22" y="12" width="36" height="32" rx="2" transform="rotate(-8 40 28)" /></>),
  rings: (<><rect x="32" y="18" width="16" height="20" rx="1" /><ellipse cx="40" cy="28" rx="30" ry="9" /><ellipse cx="40" cy="28" rx="26" ry="14" transform="rotate(35 40 28)" /></>),
  orb: (<><path d="M40 8c10 0 13 7 19 11s4 13-1 19-10 12-19 10-15-4-18-12-4-15 2-21 9-7 17-7z" /><circle cx="68" cy="16" r="2.5" /><circle cx="12" cy="40" r="2" /></>),
  wave: (<>{Array.from({ length: 6 }, (_, r) => Array.from({ length: 11 }, (_, c) => <circle key={`${r}-${c}`} cx={10 + c * 6} cy={16 + r * 5 + Math.sin(c * 0.8 + r * 0.5) * 3} r="0.9" />))}</>),
};

const ROW_HINT: Record<string, string> = {
  visual: "Hiện gì bên cạnh chữ",
  motion: "Hình chuyển động thế nào",
  animation: "Chữ và hình xuất hiện thế nào khi mở trang",
};

export function styleFields(type: SectionType): SelectField[] {
  const def = getDef(type);
  const keys = def.styleKeys ?? [];
  return def.settings.filter((f): f is SelectField => f.kind === "select" && keys.includes(f.key));
}

/** Hero thu nhỏ: chữ (data-ha) + hình (ảnh phẳng với data-hm, hoặc cảnh 3D) */
function Preview({ style, imageId, run, hasVisual }: { style: Style; imageId: string; run: number; hasVisual: boolean }) {
  const visual = hasVisual ? style.visual || "image" : null;
  const flat = visual === "image";
  return (
    <div key={`${style.animation}-${run}`} data-ha={style.animation} data-hm={flat ? style.motion : undefined} data-hm-preview aria-hidden className="relative flex h-full gap-4 overflow-hidden bg-ink p-5">
      <div className="ha-copy flex min-w-0 flex-1 flex-col justify-center gap-2">
        <div className="ha-item h-1.5 w-12 bg-accent/70" style={d(0)} />
        <p className="ha-item ha-title font-display text-[22px] leading-[1.1] text-ivory" style={d(1)}>
          {["Ra", "mắt", "thế", "hệ"].map((t, i) => (
            <span key={i}>{i > 0 && " "}<span className="ha-wm"><span className="ha-word" style={w(i)}>{t}</span></span></span>
          ))}{" "}
          <em className="text-accent"><span className="ha-wm"><span className="ha-word" style={w(4)}>mới</span></span></em>
        </p>
        <div className="ha-item flex flex-col gap-1.5" style={d(2)}>
          <div className="h-1 w-full bg-ivory/25" />
          <div className="h-1 w-3/4 bg-ivory/25" />
        </div>
        <div className="ha-item mt-1 h-4 w-16 bg-accent" style={d(3)} />
      </div>
      <div className="ha-media flex min-w-0 flex-[1.2] items-center" style={d(1.5)}>
        <div className="ha-frame relative isolate h-full w-full">
          {visual === null ? (
            <div className="flex h-full items-center justify-center text-[11px] uppercase tracking-[0.2em] text-ash">Chai 3D</div>
          ) : flat ? (
            imageId ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/media/${imageId}`} alt="" className="ha-img h-full w-full object-contain" />
            ) : (
              <div className="ha-img flex h-full w-full items-center justify-center">
                <div className="h-[70%] w-[60%] rounded-[3px] border border-ivory/30 bg-gradient-to-br from-ivory/60 via-accent/60 to-ink-3 shadow-lg" />
              </div>
            )
          ) : (
            <LazyHeroScene key={`${visual}-${run}`} scene={visual as HeroSceneName} motion={(style.motion || "auto") as HeroMotionValue} imageId={imageId} className="h-full w-full" />
          )}
        </div>
      </div>
    </div>
  );
}

export function HeroStyleEditor({
  id,
  type,
  value,
  onChange,
  imageId = "",
  inherit,
}: {
  id: string;
  type: SectionType;
  value: Style;
  onChange: (key: string, v: string) => void;
  /** Ảnh chính của khối, để xem trước với ảnh thật */
  imageId?: string;
  /** Trang dùng template: theo animation của template, hoặc chọn riêng */
  inherit?: { on: boolean; set: (on: boolean) => void; templateValue: Style };
}) {
  const fields = styleFields(type);
  const [hover, setHover] = useState<{ key: string; value: string } | null>(null);
  const [run, setRun] = useState(0);
  const locked = inherit?.on ?? false;
  const current: Style = Object.fromEntries(fields.map((f) => [f.key, (locked ? inherit!.templateValue[f.key] : value[f.key]) || f.options[0].value]));
  const shown: Style = hover && !locked ? { ...current, [hover.key]: hover.value } : current;
  const hasVisual = fields.some((f) => f.key === "visual");
  if (fields.length === 0) return null;

  return (
    <fieldset id={id} className="flex flex-col gap-4 border border-accent-light/30 bg-ink p-5">
      <legend className="px-1 text-xs uppercase tracking-[0.2em] text-accent-light">Animation của hero</legend>
      {inherit && (
        <div role="radiogroup" aria-label="Nguồn animation" className="flex flex-wrap gap-2 text-sm">
          {[
            { on: true, label: "Theo template" },
            { on: false, label: "Chọn riêng cho trang này" },
          ].map((o) => (
            <label key={String(o.on)} className={`flex cursor-pointer items-center gap-2 border px-3 py-1.5 ${inherit.on === o.on ? "border-accent-light text-accent-light" : "border-ivory/20 text-sand hover:border-ivory/40"}`}>
              <input type="radio" name={`${id}-src`} checked={inherit.on === o.on} onChange={() => inherit.set(o.on)} className="accent-[var(--color-accent)]" />
              {o.label}
            </label>
          ))}
        </div>
      )}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className={`flex flex-col gap-5 ${locked ? "pointer-events-none opacity-50" : ""}`} onMouseLeave={() => setHover(null)}>
          {fields.map((f) => {
            const sel = current[f.key];
            const info = f.options.find((o) => o.value === (hover?.key === f.key ? hover.value : sel));
            return (
              <div key={f.key} className="flex flex-col gap-2">
                <p className="text-xs text-smoke">
                  <span className="text-sand">{f.label}</span> · {ROW_HINT[f.key] ?? ""}
                </p>
                <div role="radiogroup" aria-label={f.label} className="flex flex-wrap gap-1.5">
                  {f.options.map((o) => {
                    const on = o.value === sel;
                    return (
                      <label
                        key={o.value}
                        onMouseEnter={() => setHover({ key: f.key, value: o.value })}
                        title={o.description}
                        className={`flex cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 text-xs transition-colors ${on ? "border-accent-light bg-ink-2 text-accent-light" : "border-ivory/15 text-sand hover:border-ivory/40"}`}
                      >
                        <input type="radio" name={`${id}-${f.key}`} value={o.value} checked={on} disabled={locked} onChange={() => { onChange(f.key, o.value); setRun((r) => r + 1); }} className="sr-only" />
                        {f.key === "visual" && ICONS[o.value] && (
                          <svg viewBox="0 0 80 56" aria-hidden fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-6 shrink-0">{ICONS[o.value]}</svg>
                        )}
                        {o.label}
                      </label>
                    );
                  })}
                </div>
                {info?.description && <p className="text-xs leading-5 text-ash">{info.description}</p>}
              </div>
            );
          })}
        </div>
        <div className="flex flex-col gap-2">
          <div className="relative aspect-[16/9] w-full overflow-hidden border border-ivory/10">
            <Preview style={shown} imageId={imageId} run={run} hasVisual={hasVisual} />
            {hover && !locked && <span className="absolute left-2 top-2 bg-ink/85 px-2 py-0.5 text-[10px] uppercase tracking-[0.15em] text-sand">Xem thử</span>}
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-ash">Rê chuột vào lựa chọn để xem thử. “Xoay theo cuộn trang” chỉ thấy rõ khi cuộn trang thật.</p>
            <button type="button" onClick={() => setRun((r) => r + 1)} className="shrink-0 border border-ivory/20 px-2.5 py-1 text-xs text-sand hover:border-accent-light hover:text-accent-light">↻ Xem lại</button>
          </div>
        </div>
      </div>
    </fieldset>
  );
}
