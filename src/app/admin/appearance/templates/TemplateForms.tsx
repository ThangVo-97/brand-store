"use client";

import { useState, useTransition } from "react";
import { createTemplateAction, saveTemplateMetaAction } from "../template-actions";
import type { FormResult } from "../actions";
import { Notice } from "../ui";

const field = (bad: boolean, extra = "") => `field min-h-11 ${extra} ${bad ? "border-red-400" : ""}`;

export function CreateTemplateForm({ presets, pages }: { presets: { key: string; name: string }[]; pages: { id: string; title: string }[] }) {
  const [result, setResult] = useState<FormResult>();
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => setResult(await createTemplateAction(fd)));
      }}
      className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-start"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="tpl-name" className="text-xs text-smoke">Tên template</label>
        <input id="tpl-name" name="name" required placeholder="Ví dụ: Ra mắt laptop" className={field(!!result?.errors?.name)} />
        {result?.errors?.name && <span className="text-xs text-red-300">{result.errors.name}</span>}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="tpl-from" className="text-xs text-smoke">Bắt đầu từ</label>
        <select id="tpl-from" name="from" defaultValue={presets[0] ? `preset:${presets[0].key}` : ""} className={field(false, "bg-ink")}>
          <optgroup label="Template mẫu có sẵn">
            {presets.map((p) => <option key={p.key} value={`preset:${p.key}`}>{p.name}</option>)}
          </optgroup>
          <optgroup label="Khác">
            <option value="">Trống</option>
            {pages.map((p) => <option key={p.id} value={`page:${p.id}`}>Bố cục của trang: {p.title}</option>)}
          </optgroup>
        </select>
      </div>
      <button disabled={pending} className="btn-primary min-h-11 md:mt-[22px]">{pending ? "Đang tạo…" : "Tạo template"}</button>
      {result?.message && <div className="md:col-span-3"><Notice result={result} /></div>}
    </form>
  );
}

export function TemplateMetaForm({ id, initial }: { id: string; initial: { name: string; description: string } }) {
  const [v, setV] = useState(initial);
  const [result, setResult] = useState<FormResult>();
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-col gap-4 border border-ivory/10 bg-ink-2 p-6">
      <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="tpl-meta-name" className="text-xs text-smoke">Tên template</label>
          <input id="tpl-meta-name" value={v.name} onChange={(e) => { const x = e.target.value; setV((cur) => ({ ...cur, name: x })); }} className={field(!!result?.errors?.name)} />
          {result?.errors?.name && <span className="text-xs text-red-300">{result.errors.name}</span>}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="tpl-meta-desc" className="text-xs text-smoke">Mô tả (cho admin)</label>
          <input id="tpl-meta-desc" value={v.description} onChange={(e) => { const x = e.target.value; setV((cur) => ({ ...cur, description: x })); }} className={field(false)} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" disabled={pending} onClick={() => start(async () => setResult(await saveTemplateMetaAction(id, v)))} className="btn-ghost min-h-10 px-4 text-xs">
          {pending ? "Đang lưu…" : "Lưu"}
        </button>
        <div className="min-w-0 flex-1"><Notice result={result} /></div>
      </div>
    </div>
  );
}
