"use client";

import { useState, useTransition } from "react";
import { COLOR_TOKENS, FONT_PRESETS, type ColorKey } from "@/site/brand-schema";
import type { PageBrand } from "@/site/page-brand";
import { savePageBrandAction } from "../../template-actions";
import type { FormResult } from "../../actions";
import { ImageField } from "../../ImageField";
import { Notice } from "../../ui";

const FONTS = Object.keys(FONT_PRESETS) as (keyof typeof FONT_PRESETS)[];

/** Thương hiệu riêng của trang: tên, logo, màu, font, liên hệ, nút header */
export function PageBrandForm({ pageId, enabled: initialEnabled, initial }: { pageId: string; enabled: boolean; initial: PageBrand }) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [b, setB] = useState<PageBrand>(initial);
  const [result, setResult] = useState<FormResult>();
  const [pending, start] = useTransition();
  const err = (k: string) => result?.errors?.[k];
  const cls = (k: string, extra = "") => `field min-h-11 ${extra} ${err(k) ? "border-red-400" : ""}`;
  const input = (k: string, label: string, value: string, onChange: (v: string) => void, hint?: string) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`pb-${k}`} className="text-xs text-smoke">{label}</label>
      <input id={`pb-${k}`} value={value} onChange={(e) => onChange(e.target.value)} className={cls(k)} />
      {err(k) ? <span className="text-xs text-red-300">{err(k)}</span> : hint && <span className="text-xs text-ash">{hint}</span>}
    </div>
  );
  const h = "text-xs uppercase tracking-[0.2em] text-smoke";

  return (
    <div className="flex flex-col gap-6 border border-ivory/10 bg-ink-2 p-6">
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[#C8873A]" />
        <span>
          Dùng thương hiệu riêng cho trang này
          <span className="block text-xs text-smoke">Trang có logo, màu, font riêng; header/footer kiểu landing (logo, menu theo khối của trang, nút kêu gọi), không có giỏ hàng.</span>
        </span>
      </label>

      {enabled && (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            {input("name", "Tên hãng / thương hiệu", b.name, (v) => setB((b) => ({ ...b, name: v })), "Dùng trong tiêu đề tab trình duyệt")}
            {input("wordmark", "Chữ logo", b.wordmark, (v) => setB((b) => ({ ...b, wordmark: v })), "Hiện khi chưa có ảnh logo")}
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-smoke">Logo (nên dùng PNG/WEBP nền trong, cao ≥ 80px)</span>
            <ImageField id="pb-logo" value={b.logo} onChange={(v) => setB((b) => ({ ...b, logo: v }))} error={err("logo")} />
          </div>

          <h4 className={h}>Nút trên header</h4>
          <div className="grid gap-5 md:grid-cols-3">
            {input("cta.labelVi", "Chữ – tiếng Việt", b.cta.labelVi, (v) => setB((b) => ({ ...b, cta: { ...b.cta, labelVi: v } })), "Ví dụ: Mua ngay")}
            {input("cta.labelEn", "Chữ – tiếng Anh", b.cta.labelEn, (v) => setB((b) => ({ ...b, cta: { ...b.cta, labelEn: v } })))}
            {input("cta.href", "Link", b.cta.href, (v) => setB((b) => ({ ...b, cta: { ...b.cta, href: v } })), "#products hoặc https://shop.hang.vn")}
          </div>

          <h4 className={h}>Màu</h4>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {COLOR_TOKENS.map((c) => (
              <label key={c.key} className="flex items-center gap-3 text-sm">
                <input type="color" value={b.colors[c.key]} onChange={(e) => { const x = e.target.value; setB((b) => ({ ...b, colors: { ...b.colors, [c.key as ColorKey]: x } })); }} className="h-10 w-12 shrink-0 cursor-pointer border border-ivory/20 bg-transparent" />
                <span className="flex flex-col"><span>{c.label}</span><span className="font-mono text-xs text-ash">{b.colors[c.key]}</span></span>
              </label>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-6 p-5" style={{ background: b.colors.ink, color: b.colors.ivory }}>
            <span className="text-xs uppercase tracking-[0.3em]" style={{ color: b.colors.accent }}>Xem trước</span>
            <span className="text-xl">{b.wordmark}</span>
            <span className="text-sm" style={{ color: b.colors.sand }}>Chữ phụ</span>
            <span className="px-4 py-2 text-xs uppercase tracking-[0.15em]" style={{ background: b.colors.accent, color: b.colors.ink }}>{b.cta.labelVi || "Nút"}</span>
          </div>

          <h4 className={h}>Font</h4>
          <div className="grid gap-5 md:grid-cols-2">
            {(["display", "sans"] as const).map((k) => (
              <div key={k} className="flex flex-col gap-1.5">
                <label htmlFor={`pb-font-${k}`} className="text-xs text-smoke">{k === "display" ? "Font tiêu đề" : "Font nội dung"}</label>
                <select id={`pb-font-${k}`} value={b.fonts[k]} onChange={(e) => { const x = e.target.value as keyof typeof FONT_PRESETS; setB((b) => ({ ...b, fonts: { ...b.fonts, [k]: x } })); }} className="field min-h-11 bg-ink">
                  {FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
            ))}
          </div>

          <h4 className={h}>Liên hệ & chân trang</h4>
          <div className="grid gap-5 md:grid-cols-2">
            {input("contact.phone", "Điện thoại", b.contact.phone, (v) => setB((b) => ({ ...b, contact: { ...b.contact, phone: v } })))}
            {input("contact.email", "Email", b.contact.email, (v) => setB((b) => ({ ...b, contact: { ...b.contact, email: v } })))}
            {input("contact.zalo", "Link Zalo", b.contact.zalo, (v) => setB((b) => ({ ...b, contact: { ...b.contact, zalo: v } })))}
            {input("contact.address", "Địa chỉ", b.contact.address, (v) => setB((b) => ({ ...b, contact: { ...b.contact, address: v } })))}
            {input("copyrightVi", "Dòng bản quyền – tiếng Việt", b.copyrightVi, (v) => setB((b) => ({ ...b, copyrightVi: v })))}
            {input("copyrightEn", "Dòng bản quyền – tiếng Anh", b.copyrightEn, (v) => setB((b) => ({ ...b, copyrightEn: v })))}
          </div>
        </>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button type="button" disabled={pending} onClick={() => start(async () => setResult(await savePageBrandAction(pageId, enabled ? b : null)))} className="btn-ghost min-h-10 px-4 text-xs">
          {pending ? "Đang lưu…" : "Lưu thương hiệu trang"}
        </button>
        <div className="min-w-0 flex-1"><Notice result={result} /></div>
      </div>
    </div>
  );
}
