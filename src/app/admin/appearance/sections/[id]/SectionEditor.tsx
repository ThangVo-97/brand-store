"use client";

import { useState, useTransition } from "react";
import { emptyObject, type Field } from "@/site/sections/fields";
import { getDef, type SectionData, type SectionType } from "@/site/sections/library";
import { saveSectionAction, type FormResult } from "../../actions";
import { Notice } from "../../ui";

type Value = Record<string, unknown>;
type State = Pick<SectionData, "anchor" | "navLabelVi" | "navLabelEn" | "content">;
type Errors = Record<string, string> | undefined;

const inputCls = (bad: boolean) => `field min-h-11 ${bad ? "border-red-400" : ""}`;

/** Bỏ dòng trống trong các ô "mỗi dòng một mục" trước khi lưu */
function clean(fields: Field[], v: Value): Value {
  const out: Value = { ...v };
  for (const f of fields) {
    if (f.kind === "lines") out[f.key] = ((v[f.key] as string[]) ?? []).map((s) => s.trim()).filter(Boolean);
    if (f.kind === "group") out[f.key] = clean(f.fields, (v[f.key] as Value) ?? {});
    if (f.kind === "list") out[f.key] = ((v[f.key] as Value[]) ?? []).map((item) => clean(f.fields, item));
  }
  return out;
}

function FieldInput({ field, value, onChange, path, errors }: { field: Field; value: unknown; onChange: (v: unknown) => void; path: string; errors: Errors }) {
  const error = errors?.[path];
  const id = path.replace(/\./g, "-");
  const label = (
    <label htmlFor={id} className="text-xs text-smoke">
      {field.label}
      {"optional" in field && field.optional && <span className="text-ash"> (không bắt buộc)</span>}
    </label>
  );
  const foot = error ? <span className="text-xs text-red-300">{error}</span> : "hint" in field && field.hint ? <span className="text-xs text-ash">{field.hint}</span> : null;

  switch (field.kind) {
    case "text": {
      const v = (value as string) ?? "";
      return (
        <div className="flex flex-col gap-1.5">
          {label}
          {field.multiline ? (
            <textarea id={id} value={v} onChange={(e) => onChange(e.target.value)} rows={Math.min(10, Math.max(3, Math.ceil(v.length / 90)))} className={`${inputCls(!!error)} py-3`} />
          ) : (
            <input id={id} value={v} onChange={(e) => onChange(e.target.value)} className={inputCls(!!error)} />
          )}
          <div className="flex justify-between gap-4">
            {foot ?? <span />}
            <span className={`text-xs ${v.length > field.max ? "text-red-300" : "text-ash"}`}>{v.length}/{field.max}</span>
          </div>
        </div>
      );
    }
    case "href":
      return (
        <div className="flex flex-col gap-1.5">
          {label}
          <input id={id} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="#collection, /vi/products/…, https://…" className={`${inputCls(!!error)} font-mono text-sm`} />
          {foot}
        </div>
      );
    case "lines":
      return (
        <div className="flex flex-col gap-1.5">
          {label}
          <textarea id={id} value={((value as string[]) ?? []).join("\n")} onChange={(e) => onChange(e.target.value.split("\n"))} rows={6} className={`${inputCls(!!error)} py-3`} />
          {foot}
        </div>
      );
    case "select":
      return (
        <div className="flex flex-col gap-1.5">
          {label}
          <select id={id} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className={`${inputCls(!!error)} bg-ink`}>
            {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {foot}
        </div>
      );
    case "group": {
      const v = (value as Value) ?? {};
      return (
        <fieldset className="flex flex-col gap-4 border border-ivory/10 p-4">
          <legend className="px-1 text-xs uppercase tracking-[0.15em] text-smoke">{field.label}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {field.fields.map((f) => (
              <FieldInput key={f.key} field={f} value={v[f.key]} onChange={(x) => onChange({ ...v, [f.key]: x })} path={`${path}.${f.key}`} errors={errors} />
            ))}
          </div>
        </fieldset>
      );
    }
    case "list": {
      const items = (value as Value[]) ?? [];
      const set = (next: Value[]) => onChange(next);
      const move = (i: number, d: number) => {
        const next = [...items];
        [next[i], next[i + d]] = [next[i + d], next[i]];
        set(next);
      };
      const small = "border border-ivory/20 px-2 py-1 text-xs text-sand hover:border-accent-light disabled:opacity-30";
      return (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-xs uppercase tracking-[0.15em] text-smoke">{field.label} ({items.length}/{field.max})</legend>
          {error && <span className="text-xs text-red-300">{error}</span>}
          {items.map((item, i) => (
            <div key={i} className="flex flex-col gap-4 border border-ivory/10 bg-ink p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-sand">{field.itemLabel} {i + 1}</span>
                <div className="flex gap-1.5">
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className={small} aria-label="Lên">↑</button>
                  <button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} className={small} aria-label="Xuống">↓</button>
                  <button type="button" disabled={items.length <= field.min} onClick={() => set(items.filter((_, j) => j !== i))} className={small}>Xoá</button>
                </div>
              </div>
              {field.fields.map((f) => (
                <FieldInput key={f.key} field={f} value={item[f.key]} onChange={(x) => set(items.map((it, j) => (j === i ? { ...it, [f.key]: x } : it)))} path={`${path}.${i}.${f.key}`} errors={errors} />
              ))}
            </div>
          ))}
          {items.length < field.max && (
            <button type="button" onClick={() => set([...items, emptyObject(field.fields)])} className="btn-ghost min-h-10 w-fit px-4 text-xs">
              + Thêm {field.itemLabel.toLowerCase()}
            </button>
          )}
        </fieldset>
      );
    }
  }
}

export function SectionEditor({ id, type, enabled, initial }: { id: string; type: SectionType; enabled: boolean; initial: State }) {
  const def = getDef(type);
  const [state, setState] = useState<State>(initial);
  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [result, setResult] = useState<FormResult>();
  const [pending, start] = useTransition();
  const errors = result?.errors;
  const langHasError = (l: string) => Object.keys(errors ?? {}).some((k) => k.startsWith(`content.${l}.`));

  const setContent = (part: "settings" | "vi" | "en", v: Value) => setState((s) => ({ ...s, content: { ...s.content, [part]: v } }));
  const top = (key: "anchor" | "navLabelVi" | "navLabelEn", label: string, hint: string) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={key} className="text-xs text-smoke">{label}</label>
      <input id={key} value={state[key]} onChange={(e) => setState((s) => ({ ...s, [key]: e.target.value }))} className={`${inputCls(!!errors?.[key])} ${key === "anchor" ? "font-mono text-sm" : ""}`} />
      {errors?.[key] ? <span className="text-xs text-red-300">{errors[key]}</span> : <span className="text-xs text-ash">{hint}</span>}
    </div>
  );

  function save() {
    const payload = {
      ...state,
      content: { settings: state.content.settings, vi: clean(def.fields, state.content.vi), en: clean(def.fields, state.content.en) },
    };
    start(async () => {
      const r = await saveSectionAction(id, payload);
      setResult(r);
      if (!r.ok && Object.keys(r.errors ?? {}).some((k) => k.startsWith(`content.${lang === "vi" ? "en" : "vi"}.`)) && !Object.keys(r.errors ?? {}).some((k) => k.startsWith(`content.${lang}.`))) {
        setLang(lang === "vi" ? "en" : "vi"); // nhảy sang tab đang có lỗi
      }
    });
  }

  const card = "flex flex-col gap-5 border border-ivory/10 bg-ink-2 p-6";
  return (
    <div className="flex flex-col gap-8">
      <section className={card}>
        <h3 className="text-xs uppercase tracking-[0.2em] text-smoke">Vị trí & menu</h3>
        <div className="grid gap-5 md:grid-cols-3">
          {top("anchor", "Anchor (id của khối)", "Để link tới khối: #anchor. Ví dụ: collection")}
          {top("navLabelVi", "Nhãn menu – tiếng Việt", "Có nhãn → khối hiện trên menu")}
          {top("navLabelEn", "Nhãn menu – tiếng Anh", "Để trống → không hiện trên menu tiếng Anh")}
        </div>
      </section>

      {def.settings.length > 0 && (
        <section className={card}>
          <h3 className="text-xs uppercase tracking-[0.2em] text-smoke">Cài đặt (chung cho hai ngôn ngữ)</h3>
          <div className="grid gap-5 md:grid-cols-3">
            {def.settings.map((f) => (
              <FieldInput key={f.key} field={f} value={state.content.settings[f.key]} onChange={(v) => setContent("settings", { ...state.content.settings, [f.key]: v })} path={`content.settings.${f.key}`} errors={errors} />
            ))}
          </div>
        </section>
      )}

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div role="tablist" className="flex border border-ivory/20">
            {(["vi", "en"] as const).map((l) => (
              <button key={l} type="button" role="tab" aria-selected={lang === l} onClick={() => setLang(l)} className={`px-5 py-2 text-sm ${lang === l ? "bg-ivory text-ink" : "text-sand"}`}>
                {l === "vi" ? "Tiếng Việt" : "English"}
                {langHasError(l) && <span className="ml-2 text-red-400">●</span>}
              </button>
            ))}
          </div>
          {lang === "en" && (
            <button type="button" onClick={() => confirm("Chép toàn bộ nội dung tiếng Việt sang tiếng Anh (ghi đè)?") && setContent("en", structuredClone(state.content.vi))} className="text-xs text-smoke hover:text-accent-light">
              Chép từ tiếng Việt
            </button>
          )}
        </div>
        <div key={lang} className="flex flex-col gap-5">
          {def.fields.map((f) => (
            <FieldInput key={f.key} field={f} value={state.content[lang][f.key]} onChange={(v) => setContent(lang, { ...state.content[lang], [f.key]: v })} path={`content.${lang}.${f.key}`} errors={errors} />
          ))}
        </div>
      </section>

      <div className="sticky bottom-0 flex flex-wrap items-center gap-4 border-t border-ivory/10 bg-ink py-4">
        <button type="button" onClick={save} disabled={pending} className="btn-primary">{pending ? "Đang lưu…" : "Lưu khối"}</button>
        {enabled && state.anchor && <a href={`/${lang}#${state.anchor}`} target="_blank" className="text-sm text-smoke hover:text-accent-light">Xem trên web ↗</a>}
        <div className="min-w-0 flex-1"><Notice result={result} /></div>
      </div>
    </div>
  );
}
