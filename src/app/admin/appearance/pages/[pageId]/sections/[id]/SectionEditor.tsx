"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { clean, FieldInput, inputCls, type Value } from "../../../../FieldInput";
import { getDef, type SectionData, type SectionType } from "@/site/sections/library";
import { saveSectionAction, type FormResult } from "../../../../actions";
import { saveSlotAction } from "../../../../template-actions";
import { Notice } from "../../../../ui";
import { HeroStyleEditor } from "../../../../HeroStyleEditor";

type State = Pick<SectionData, "anchor" | "navLabelVi" | "navLabelEn" | "content">;

/**
 * target "section": khối của trang tự do. target "slot": khối của template – vi/en là nội dung mẫu,
 * mỗi trang dùng template điền nội dung riêng.
 */
export function SectionEditor({ id, type, enabled, initial, pagePath, isHome, backHref, target = "section" }: { id: string; type: SectionType; enabled: boolean; initial: State; pagePath: string | null; isHome: boolean; /** Lưu thành công → quay về danh sách khối */ backHref: string; target?: "section" | "slot" }) {
  const def = getDef(type);
  const router = useRouter();
  /** Ô cài đặt thường (nền, bố cục…); các ô animation của hero hiện trong khối HeroStyleEditor */
  const plainSettings = def.settings.filter((f) => !(def.styleKeys ?? []).includes(f.key));
  const [state, setState] = useState<State>(initial);
  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [result, setResult] = useState<FormResult>();
  const [pending, start] = useTransition();
  const errors = result?.errors;
  const langHasError = (l: string) => Object.keys(errors ?? {}).some((k) => k.startsWith(`content.${l}.`));

  const setContent = (part: "settings" | "vi" | "en", v: Value) => setState((s) => ({ ...s, content: { ...s.content, [part]: v } }));
  /** Cập nhật một ô của phần settings / vi / en, tính từ state mới nhất */
  const setField = (part: "settings" | "vi" | "en", key: string) => (fn: (old: unknown) => unknown) =>
    setState((s) => ({ ...s, content: { ...s.content, [part]: { ...s.content[part], [key]: fn(s.content[part][key]) } } }));
  const top = (key: "anchor" | "navLabelVi" | "navLabelEn", label: string, hint: string) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={key} className="text-xs text-smoke">{label}</label>
      <input id={key} value={state[key]} onChange={(e) => { const x = e.target.value; setState((s) => ({ ...s, [key]: x })); }} className={`${inputCls(!!errors?.[key])} ${key === "anchor" ? "font-mono text-sm" : ""}`} />
      {errors?.[key] ? <span className="text-xs text-red-300">{errors[key]}</span> : <span className="text-xs text-ash">{hint}</span>}
    </div>
  );

  function save() {
    const payload = {
      ...state,
      content: { settings: state.content.settings, vi: clean(def.fields, state.content.vi), en: clean(def.fields, state.content.en) },
    };
    start(async () => {
      const r = await (target === "slot" ? saveSlotAction : saveSectionAction)(id, payload);
      if (r.ok) {
        // Về trang trước (danh sách khối), cuộn tới khối vừa lưu và báo đã lưu
        router.push(`${backHref}?saved=${id}#block-${id}`);
        return;
      }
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
          {top("navLabelVi", "Nhãn menu – tiếng Việt", target === "slot" || isHome ? "Có nhãn → khối hiện trên menu" : "Ở trang không phải trang chủ: chỉ có tác dụng khi trang có thương hiệu riêng")}
          {top("navLabelEn", "Nhãn menu – tiếng Anh", "Để trống → không hiện trên menu tiếng Anh")}
        </div>
      </section>

      {def.settings.length > 0 && (
        <section className={card}>
          <h3 className="text-xs uppercase tracking-[0.2em] text-smoke">Cài đặt (chung cho hai ngôn ngữ)</h3>
          {plainSettings.length > 0 && (
            <div className="grid gap-5 md:grid-cols-3">
              {plainSettings.map((f) => (
                <FieldInput key={f.key} field={f} value={state.content.settings[f.key]} onChange={setField("settings", f.key)} path={`content.settings.${f.key}`} errors={errors} />
              ))}
            </div>
          )}
          {/* Hero: hình bên phải + chuyển động + hiệu ứng chữ gộp thành một khối */}
          <HeroStyleEditor
            id="hero-style"
            type={type}
            value={state.content.settings as Record<string, string>}
            onChange={(key, v) => setField("settings", key)(() => v)}
            imageId={typeof state.content.vi.image === "string" ? state.content.vi.image : ""}
          />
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
        {target === "slot" && (
          <p className="text-xs text-ash">Đây là <strong className="text-sand">nội dung mẫu</strong>: hiện ở các trang dùng template mà chưa điền khối này. Mỗi trang sửa hình &amp; chữ riêng ở trang đó.</p>
        )}
        <div key={lang} className="flex flex-col gap-5">
          {def.fields.map((f) => (
            <FieldInput key={f.key} field={f} value={state.content[lang][f.key]} onChange={setField(lang, f.key)} path={`content.${lang}.${f.key}`} errors={errors} />
          ))}
        </div>
      </section>

      <div className="sticky bottom-0 flex flex-wrap items-center gap-4 border-t border-ivory/10 bg-ink py-4">
        <button type="button" onClick={save} disabled={pending} className="btn-primary">{pending ? "Đang lưu…" : "Lưu khối"}</button>
        {enabled && pagePath !== null && <a href={`/${lang}${pagePath}${state.anchor ? `#${state.anchor}` : ""}`} target="_blank" className="text-sm text-smoke hover:text-accent-light">Xem trên web ↗</a>}
        <div className="min-w-0 flex-1"><Notice result={result} /></div>
      </div>
    </div>
  );
}
