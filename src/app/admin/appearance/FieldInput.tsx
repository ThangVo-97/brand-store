"use client";

import { emptyObject, type Field } from "@/site/sections/fields";
import { ImageField } from "./ImageField";
import { HeroAnimationPicker } from "./HeroAnimationPicker";

/** Form sinh từ khai báo ô nhập của khối (dùng cho sửa khối, sửa template, sửa nội dung trang) */
export type Value = Record<string, unknown>;
export type Errors = Record<string, string> | undefined;

export const inputCls = (bad: boolean) => `field min-h-11 ${bad ? "border-red-400" : ""}`;

/** Bỏ dòng trống trong các ô "mỗi dòng một mục" trước khi lưu */
export function clean(fields: Field[], v: Value): Value {
  const out: Value = { ...v };
  for (const f of fields) {
    if (f.kind === "lines") out[f.key] = ((v[f.key] as string[]) ?? []).map((s) => s.trim()).filter(Boolean);
    if (f.kind === "group") out[f.key] = clean(f.fields, (v[f.key] as Value) ?? {});
    if (f.kind === "list") out[f.key] = ((v[f.key] as Value[]) ?? []).map((item) => clean(f.fields, item));
  }
  return out;
}

/** Cập nhật dạng hàm (cũ → mới): mọi cấp lồng nhau đều tính từ state mới nhất, gõ nhanh/tự điền không bị ghi đè */
export type Update = (fn: (old: unknown) => unknown) => void;

export function FieldInput({ field, value, onChange: update, path, errors }: { field: Field; value: unknown; onChange: Update; path: string; errors: Errors }) {
  const onChange = (v: unknown) => update(() => v);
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
    case "image":
      return (
        <div className="flex flex-col gap-1.5">
          {label}
          <ImageField id={id} value={(value as string) ?? ""} onChange={onChange} error={error} placeholderHint={path.includes(".en.") ? "Trống → dùng ảnh bản tiếng Việt" : undefined} />
          {!error && "hint" in field && field.hint && <span className="text-xs text-ash">{field.hint}</span>}
        </div>
      );
    case "select":
      if (field.picker === "heroAnimation")
        return <HeroAnimationPicker id={id} label={field.label} options={field.options} value={(value as string) ?? ""} onChange={onChange} />;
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
              <FieldInput key={f.key} field={f} value={v[f.key]} onChange={(fn) => update((old) => { const o = (old as Value) ?? {}; return { ...o, [f.key]: fn(o[f.key]) }; })} path={`${path}.${f.key}`} errors={errors} />
            ))}
          </div>
        </fieldset>
      );
    }
    case "list": {
      const items = (value as Value[]) ?? [];
      const setList = (fn: (list: Value[]) => Value[]) => update((old) => fn((old as Value[]) ?? []));
      const move = (i: number, d: number) =>
        setList((list) => {
          const next = [...list];
          [next[i], next[i + d]] = [next[i + d], next[i]];
          return next;
        });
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
                  <button type="button" disabled={items.length <= field.min} onClick={() => setList((list) => list.filter((_, j) => j !== i))} className={small}>Xoá</button>
                </div>
              </div>
              {field.fields.map((f) => (
                <FieldInput key={f.key} field={f} value={item[f.key]} onChange={(fn) => setList((list) => list.map((it, j) => (j === i ? { ...it, [f.key]: fn(it[f.key]) } : it)))} path={`${path}.${i}.${f.key}`} errors={errors} />
              ))}
            </div>
          ))}
          {items.length < field.max && (
            <button type="button" onClick={() => setList((list) => [...list, emptyObject(field.fields)])} className="btn-ghost min-h-10 w-fit px-4 text-xs">
              + Thêm {field.itemLabel.toLowerCase()}
            </button>
          )}
        </fieldset>
      );
    }
  }
}

