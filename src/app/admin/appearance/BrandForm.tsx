"use client";

import { useState, useTransition } from "react";
import { COLOR_TOKENS, FONT_PRESETS, type BrandSettings, type ColorKey } from "@/site/brand-schema";
import { saveBrandAction, type FormResult } from "./actions";
import { Notice } from "./ui";

const FONTS = Object.keys(FONT_PRESETS) as (keyof typeof FONT_PRESETS)[];

export function BrandForm({ brand }: { brand: BrandSettings }) {
  const [result, setResult] = useState<FormResult>();
  const [pending, start] = useTransition();
  const [colors, setColors] = useState(brand.colors);
  const err = (path: string) => result?.errors?.[path];

  const input = (name: string, label: string, value: string, opts: { hint?: string; multiline?: boolean; placeholder?: string } = {}) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-xs text-smoke">{label}</label>
      {opts.multiline ? (
        <textarea id={name} name={name} defaultValue={value} rows={3} className={`field py-3 ${err(name) ? "border-red-400" : ""}`} />
      ) : (
        <input id={name} name={name} defaultValue={value} placeholder={opts.placeholder} className={`field min-h-11 ${err(name) ? "border-red-400" : ""}`} />
      )}
      {err(name) ? <span className="text-xs text-red-300">{err(name)}</span> : opts.hint && <span className="text-xs text-ash">{opts.hint}</span>}
    </div>
  );

  const card = "flex flex-col gap-5 border border-ivory/10 bg-ink-2 p-6";
  const h2 = "text-xs uppercase tracking-[0.2em] text-smoke";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => setResult(await saveBrandAction(fd)));
      }}
      className="flex flex-col gap-8"
    >
      <section className={card}>
        <h2 className={h2}>Nhận diện</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {input("name", "Tên thương hiệu", brand.name, { hint: "Dùng trong tiêu đề trang, SEO" })}
          {input("wordmark", "Chữ logo", brand.wordmark, { hint: "Hiện ở header, footer, nhãn chai" })}
          {input("productLine", "Dòng sản phẩm", brand.productLine, { hint: "In trên nhãn chai 3D và trang sản phẩm" })}
          {input("orderPrefix", "Tiền tố mã đơn", brand.orderPrefix, { hint: "2–3 chữ in hoa, ví dụ MS → MS261118-7K3P. Chỉ áp dụng cho đơn mới." })}
        </div>
      </section>

      <section className={card}>
        <h2 className={h2}>Màu sắc</h2>
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {COLOR_TOKENS.map((c) => (
            <label key={c.key} className="flex items-center gap-3 text-sm">
              <input
                type="color"
                name={`colors.${c.key}`}
                value={colors[c.key]}
                onChange={(e) => setColors((prev) => ({ ...prev, [c.key as ColorKey]: e.target.value }))}
                className="h-10 w-12 shrink-0 cursor-pointer border border-ivory/20 bg-transparent"
              />
              <span className="flex flex-col">
                <span>{c.label}</span>
                <span className="font-mono text-xs text-ash">{colors[c.key]}</span>
              </span>
            </label>
          ))}
        </div>
        {/* Xem trước nhanh, dùng đúng các màu đang chọn */}
        <div className="flex flex-wrap items-center gap-6 p-6" style={{ background: colors.ink, color: colors.ivory }}>
          <span className="text-xs uppercase tracking-[0.3em]" style={{ color: colors.accent }}>Dòng nhỏ</span>
          <span className="text-2xl" style={{ fontFamily: "serif" }}>Tiêu đề mẫu</span>
          <span className="text-sm" style={{ color: colors.sand }}>Chữ phụ</span>
          <span className="text-sm" style={{ color: colors.accentLight }}>1.250.000 ₫</span>
          <span className="px-5 py-2.5 text-xs uppercase tracking-[0.15em]" style={{ background: colors.accent, color: colors.ink }}>Nút chính</span>
          <span className="px-4 py-2 text-sm" style={{ background: colors.ivory, color: colors.umber }}>Khối nền sáng</span>
        </div>
      </section>

      <section className={card}>
        <h2 className={h2}>Font chữ</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {(["display", "sans"] as const).map((k) => (
            <div key={k} className="flex flex-col gap-1.5">
              <label htmlFor={`fonts.${k}`} className="text-xs text-smoke">{k === "display" ? "Font tiêu đề" : "Font nội dung"}</label>
              <select id={`fonts.${k}`} name={`fonts.${k}`} defaultValue={brand.fonts[k]} className="field min-h-11 bg-ink">
                {FONTS.map((f) => <option key={f} value={f}>{f} ({FONT_PRESETS[f].fallback === "serif" ? "có chân" : "không chân"})</option>)}
              </select>
            </div>
          ))}
        </div>
        <p className="text-xs text-ash">Chỉ gồm font Google có hỗ trợ tiếng Việt. Thêm font: sửa FONT_PRESETS trong src/site/brand-schema.ts.</p>
      </section>

      <section className={card}>
        <h2 className={h2}>Liên hệ (hiện ở chân trang, để trống thì ẩn)</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {input("contact.phone", "Điện thoại", brand.contact.phone)}
          {input("contact.email", "Email", brand.contact.email)}
          {input("contact.zalo", "Link Zalo", brand.contact.zalo, { placeholder: "https://zalo.me/…" })}
          {input("contact.address", "Địa chỉ", brand.contact.address)}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        {(["vi", "en"] as const).map((l) => (
          <section key={l} className={card}>
            <h2 className={h2}>{l === "vi" ? "Nội dung tiếng Việt" : "Nội dung tiếng Anh"}</h2>
            {input(`${l}.metaTitle`, "Tiêu đề SEO", brand[l].metaTitle)}
            {input(`${l}.metaDescription`, "Mô tả SEO", brand[l].metaDescription, { multiline: true })}
            {input(`${l}.collectionName`, "Tên bộ sưu tập", brand[l].collectionName, { hint: "Hiện cạnh dòng sản phẩm trên trang chi tiết" })}
            {input(`${l}.newsletterText`, "Câu mời nhận tin (chân trang)", brand[l].newsletterText, { multiline: true })}
            {input(`${l}.copyright`, "Dòng bản quyền", brand[l].copyright)}
          </section>
        ))}
      </div>

      <div className="sticky bottom-0 flex flex-wrap items-center gap-4 border-t border-ivory/10 bg-ink py-4">
        <button disabled={pending} className="btn-primary">{pending ? "Đang lưu…" : "Lưu thương hiệu"}</button>
        <div className="min-w-0 flex-1"><Notice result={result} /></div>
      </div>
    </form>
  );
}
