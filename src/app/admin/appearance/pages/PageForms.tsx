"use client";

import { useState, useTransition } from "react";
import { slugify } from "@/lib/product-schema";
import type { PageMeta } from "@/site/page-schema";
import { createPageAction, savePageMetaAction, type FormResult } from "../actions";
import { Notice } from "../ui";

const field = (bad: boolean, extra = "") => `field min-h-11 ${extra} ${bad ? "border-red-400" : ""}`;

/** Tạo trang mới: trang trống hoặc nhân bản từ trang có sẵn */
export function CreatePageForm({ pages, templates, base }: { pages: { id: string; title: string; isHome: boolean }[]; templates: { id: string; name: string }[]; base: string }) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [result, setResult] = useState<FormResult>();
  const [pending, start] = useTransition();
  const err = (k: string) => result?.errors?.[k];
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => setResult(await createPageAction(fd))); // thành công → chuyển trang
      }}
      className="grid gap-4 md:grid-cols-[1fr_1fr_1fr_auto] md:items-start"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="new-title" className="text-xs text-smoke">Tên trang</label>
        <input id="new-title" name="title" value={title} placeholder="Ví dụ: Tết 2027" required
          onChange={(e) => { setTitle(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }} className={field(!!err("title"))} />
        {err("title") && <span className="text-xs text-red-300">{err("title")}</span>}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="new-slug" className="text-xs text-smoke">Slug</label>
        <input id="new-slug" name="slug" value={slug} required onChange={(e) => { setSlugTouched(true); setSlug(e.target.value); }} className={field(!!err("slug"), "font-mono text-sm")} />
        {err("slug") ? <span className="text-xs text-red-300">{err("slug")}</span> : <span className="text-xs text-ash">{base}/p/{slug || "…"}</span>}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="new-from" className="text-xs text-smoke">Bắt đầu từ</label>
        <select id="new-from" name="from" defaultValue={templates[0] ? `template:${templates[0].id}` : ""} className={field(false, "bg-ink")}>
          {templates.length > 0 && (
            <optgroup label="Dùng template (chỉ thay hình & chữ)">
              {templates.map((t) => <option key={t.id} value={`template:${t.id}`}>Template: {t.name}</option>)}
            </optgroup>
          )}
          <optgroup label="Tự do (tự thêm/bớt khối)">
            <option value="">Trang trống</option>
            {pages.map((p) => <option key={p.id} value={`page:${p.id}`}>Bản sao của: {p.title}{p.isHome ? " (trang chủ)" : ""}</option>)}
          </optgroup>
        </select>
      </div>
      <button disabled={pending} className="btn-primary min-h-11 md:mt-[22px]">{pending ? "Đang tạo…" : "Tạo trang"}</button>
      {result?.message && <div className="md:col-span-4"><Notice result={result} /></div>}
    </form>
  );
}

/** Tên, slug và SEO riêng của một trang */
export function PageMetaForm({ id, initial, isHome, base }: { id: string; initial: Omit<PageMeta, "status">; isHome: boolean; base: string }) {
  const [v, setV] = useState(initial);
  const [result, setResult] = useState<FormResult>();
  const [pending, start] = useTransition();
  const err = (k: string) => result?.errors?.[k];
  const input = (k: keyof typeof v, label: string, hint?: string, multiline = false) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`meta-${k}`} className="text-xs text-smoke">{label}</label>
      {multiline ? (
        <textarea id={`meta-${k}`} rows={2} value={v[k]} onChange={(e) => { const x = e.target.value; setV((cur) => ({ ...cur, [k]: x })); }} className={field(!!err(k), "py-3")} />
      ) : (
        <input id={`meta-${k}`} value={v[k]} onChange={(e) => { const x = e.target.value; setV((cur) => ({ ...cur, [k]: x })); }} className={field(!!err(k), k === "slug" ? "font-mono text-sm" : "")} />
      )}
      {err(k) ? <span className="text-xs text-red-300">{err(k)}</span> : hint && <span className="text-xs text-ash">{hint}</span>}
    </div>
  );
  return (
    <details className="border border-ivory/10 bg-ink-2" open={Boolean(result && !result.ok)}>
      <summary className="cursor-pointer px-6 py-4 text-xs uppercase tracking-[0.2em] text-smoke">Thông tin trang & SEO</summary>
      <div className="flex flex-col gap-5 px-6 pb-6">
        <div className="grid gap-5 md:grid-cols-2">
          {input("title", "Tên trang (để admin nhận ra)")}
          {input("slug", "Slug", isHome ? `Trang chủ luôn ở ${base}, slug chỉ dùng khi trang này thôi làm trang chủ` : `${base}/p/${v.slug}`)}
          {input("metaTitleVi", "Tiêu đề SEO · Tiếng Việt", "Để trống → dùng tên trang (trang chủ: dùng của thương hiệu)")}
          {input("metaTitleEn", "Tiêu đề SEO · English")}
          {input("metaDescriptionVi", "Mô tả SEO · Tiếng Việt", "Để trống → dùng mô tả của thương hiệu", true)}
          {input("metaDescriptionEn", "Mô tả SEO · English", undefined, true)}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" disabled={pending} onClick={() => start(async () => setResult(await savePageMetaAction(id, v)))} className="btn-ghost min-h-10 px-4 text-xs">
            {pending ? "Đang lưu…" : "Lưu thông tin trang"}
          </button>
          <div className="min-w-0 flex-1"><Notice result={result} /></div>
        </div>
      </div>
    </details>
  );
}
