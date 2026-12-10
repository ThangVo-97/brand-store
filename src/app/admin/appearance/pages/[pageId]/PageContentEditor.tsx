"use client";

import { useState, useTransition } from "react";
import { getDef, type SectionType } from "@/site/sections/library";
import { clean, FieldInput, type Value } from "../../FieldInput";
import { savePageContentAction } from "../../template-actions";
import type { FormResult } from "../../actions";
import { Notice } from "../../ui";
import { HeroStyleEditor, styleFields } from "../../HeroStyleEditor";
import type { TemplateContentData } from "@/site/page-schema";

type Style = Record<string, string>;
/** templateStyle = animation của template cho khối này (hero) */
type Slot = { id: string; type: SectionType; enabled: boolean; anchor: string; defaults: { vi: Value; en: Value }; templateStyle: Style };
type Content = Record<string, { vi: Value; en: Value }>;

/**
 * Sửa hình & chữ của một trang dùng template: mọi khối trên một form.
 * Khối chưa sửa giữ "nội dung mẫu" của template (template đổi nội dung mẫu thì trang đổi theo).
 */
export function PageContentEditor({ pageId, slots, initial }: { pageId: string; slots: Slot[]; initial: TemplateContentData }) {
  const own = (id: string) => (initial[id]?.vi && initial[id]?.en ? { vi: initial[id].vi as Value, en: initial[id].en as Value } : null);
  const [content, setContent] = useState<Content>(() => Object.fromEntries(slots.map((s) => [s.id, own(s.id) ?? structuredClone(s.defaults)])));
  const [custom, setCustom] = useState<Set<string>>(() => new Set(slots.filter((s) => own(s.id)).map((s) => s.id)));
  /** Animation riêng của trang cho khối hero; null = theo template */
  const [styles, setStyles] = useState<Record<string, Style | null>>(() => Object.fromEntries(slots.map((s) => [s.id, initial[s.id]?.style ?? null])));
  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [result, setResult] = useState<FormResult>();
  const [pending, start] = useTransition();
  const errors = result?.errors;

  const update = (slotId: string, key: string) => (fn: (old: unknown) => unknown) => {
    setContent((c) => ({ ...c, [slotId]: { ...c[slotId], [lang]: { ...c[slotId][lang], [key]: fn(c[slotId][lang][key]) } } }));
    setCustom((s) => new Set(s).add(slotId));
  };
  const reset = (slot: Slot) => {
    setContent((c) => ({ ...c, [slot.id]: structuredClone(slot.defaults) }));
    setCustom((s) => {
      const n = new Set(s);
      n.delete(slot.id);
      return n;
    });
  };
  const hasError = (l: string) => Object.keys(errors ?? {}).some((k) => k.split(".")[1] === l);

  function save() {
    const payload: TemplateContentData = {};
    for (const slot of slots) {
      const entry: TemplateContentData[string] = {};
      if (custom.has(slot.id)) {
        const fields = getDef(slot.type).fields;
        Object.assign(entry, { vi: clean(fields, content[slot.id].vi), en: clean(fields, content[slot.id].en) });
      }
      const st = styles[slot.id];
      if (st) entry.style = st;
      if (Object.keys(entry).length) payload[slot.id] = entry;
    }
    start(async () => {
      const r = await savePageContentAction(pageId, payload);
      setResult(r);
      const other = lang === "vi" ? "en" : "vi";
      if (!r.ok && !hasErrorIn(r, lang) && hasErrorIn(r, other)) setLang(other);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-ivory/10 bg-ink py-3">
        <div role="tablist" className="flex border border-ivory/20">
          {(["vi", "en"] as const).map((l) => (
            <button key={l} type="button" role="tab" aria-selected={lang === l} onClick={() => setLang(l)} className={`px-5 py-2 text-sm ${lang === l ? "bg-ivory text-ink" : "text-sand"}`}>
              {l === "vi" ? "Tiếng Việt" : "English"}
              {hasError(l) && <span className="ml-2 text-red-400">●</span>}
            </button>
          ))}
        </div>
        {lang === "en" && <p className="text-xs text-ash">Ô ảnh để trống ở bản tiếng Anh → dùng ảnh bản tiếng Việt.</p>}
        {/* Mục lục: nhảy nhanh tới từng khối */}
        <nav aria-label="Các khối" className="flex w-full flex-wrap gap-1.5">
          {slots.map((slot, i) => (
            <a key={slot.id} href={`#slot-${slot.id}`} className={`border px-2 py-1 text-[11px] hover:border-accent-light hover:text-accent-light ${custom.has(slot.id) ? "border-emerald-400/40 text-emerald-200" : "border-ivory/15 text-smoke"}`}>
              {i + 1}. {getDef(slot.type).label}
            </a>
          ))}
        </nav>
      </div>

      {slots.map((slot, i) => {
        const def = getDef(slot.type);
        return (
          <section key={slot.id} id={`slot-${slot.id}`} className={`scroll-mt-28 flex flex-col gap-5 border border-ivory/10 p-6 ${slot.enabled ? "bg-ink-2" : "bg-ink opacity-60"}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-display text-xl text-ash">{i + 1}</span>
                <span className="font-medium">{def.label}</span>
                {slot.anchor && <span className="font-mono text-xs text-ash">#{slot.anchor}</span>}
                {!slot.enabled && <span className="border border-ivory/20 px-1.5 text-[11px] text-smoke">template đang ẩn khối này</span>}
                {custom.has(slot.id) ? (
                  <span className="border border-emerald-400/40 px-1.5 text-[11px] text-emerald-300">nội dung riêng</span>
                ) : (
                  <span className="border border-ivory/20 px-1.5 text-[11px] text-smoke">đang dùng nội dung mẫu</span>
                )}
                {styles[slot.id] && <span className="border border-accent-light/40 px-1.5 text-[11px] text-accent-light">animation riêng</span>}
              </h3>
              {custom.has(slot.id) && (
                <button type="button" onClick={() => confirm("Bỏ nội dung riêng của khối này, dùng lại nội dung mẫu của template?") && reset(slot)} className="text-xs text-smoke hover:text-accent-light">
                  Dùng lại nội dung mẫu
                </button>
              )}
            </div>
            {styleFields(slot.type).length > 0 && (
              <HeroStyleEditor
                id={`style-${slot.id}`}
                type={slot.type}
                value={styles[slot.id] ?? slot.templateStyle}
                onChange={(key, v) => setStyles((m) => ({ ...m, [slot.id]: { ...(m[slot.id] ?? slot.templateStyle), [key]: v } }))}
                imageId={typeof content[slot.id].vi.image === "string" ? (content[slot.id].vi.image as string) : ""}
                inherit={{
                  on: styles[slot.id] === null,
                  set: (on) => setStyles((m) => ({ ...m, [slot.id]: on ? null : { ...slot.templateStyle } })),
                  templateValue: slot.templateStyle,
                }}
              />
            )}
            <div key={lang} className="flex flex-col gap-5">
              {def.fields.map((f) => (
                <FieldInput
                  key={f.key}
                  field={f}
                  value={content[slot.id][lang][f.key]}
                  onChange={update(slot.id, f.key)}
                  path={`${slot.id}.${lang}.${f.key}`}
                  errors={errors}
                />
              ))}
            </div>
          </section>
        );
      })}

      <div className="sticky bottom-0 flex flex-wrap items-center gap-4 border-t border-ivory/10 bg-ink py-4">
        <button type="button" onClick={save} disabled={pending} className="btn-primary">{pending ? "Đang lưu…" : "Lưu nội dung trang"}</button>
        <div className="min-w-0 flex-1"><Notice result={result} /></div>
      </div>
    </div>
  );
}

function hasErrorIn(r: FormResult, l: string) {
  return Object.keys(r.errors ?? {}).some((k) => k.split(".")[1] === l);
}
