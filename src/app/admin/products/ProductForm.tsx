"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ProductPhoto } from "@/components/ProductPhoto";
import { ImageField } from "../appearance/ImageField";
import { MOODS, slugify, type ProductInput } from "@/lib/product-schema";
import { formatVnd } from "@/lib/format";
import { deleteProductAction, saveProductAction, type ProductFormResult } from "../actions";

type Variant = ProductInput["variants"][number] & { sku?: string };
type State = Omit<ProductInput, "variants"> & { variants: Variant[] };

export const EMPTY_PRODUCT: State = {
  name: "",
  slug: "",
  shape: "RECT",
  mood: "WARM",
  tint: "#C8873A",
  imageId: "",
  active: true,
  notes: { vi: "", en: "" },
  tagline: { vi: "", en: "" },
  description: { vi: "", en: "" },
  pyramid: { top: { vi: "", en: "" }, heart: { vi: "", en: "" }, base: { vi: "", en: "" } },
  variants: [{ sizeMl: 50, price: 0, stock: 0 }],
};

const LANGS = [
  { key: "vi", label: "Tiếng Việt" },
  { key: "en", label: "English" },
] as const;

/** Cửa hàng chứa sản phẩm: loại hàng (form nước hoa / snack), đơn vị, link gốc */
export type ProductStore = { catalog: "PERFUME" | "SNACK"; unit: string; base: string; wordmark: string };

export function ProductForm({ id, initial, store }: { id: string | null; initial: State; store: ProductStore }) {
  const snack = store.catalog === "SNACK";
  const sizeWord = snack ? "Khối lượng" : "Dung tích";
  const router = useRouter();
  const [p, setP] = useState<State>(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const [result, setResult] = useState<ProductFormResult>();
  const [pending, start] = useTransition();
  const err = (path: string) => result?.errors?.[path];
  const cls = (path: string, extra = "") => `field min-h-11 ${extra} ${err(path) ? "border-red-400" : ""}`;
  const errText = (path: string) => err(path) && <span className="text-xs text-red-300">{err(path)}</span>;

  const set = <K extends keyof State>(k: K, v: State[K]) => setP((s) => ({ ...s, [k]: v }));
  const setVariant = (i: number, patch: Partial<Variant>) => setP((s) => ({ ...s, variants: s.variants.map((v, j) => (j === i ? { ...v, ...patch } : v)) }));

  function save() {
    start(async () => {
      const r = await saveProductAction(id, { ...p, variants: p.variants.map(({ sku: _sku, ...v }) => v) });
      if (r.ok && r.id) {
        // Tải lại form với dữ liệu mới (id dung tích mới, tồn kho mới)
        router.push(`/admin/products/${r.id}?saved=${Date.now()}`);
      } else setResult(r);
    });
  }

  const card = "flex flex-col gap-5 border border-ivory/10 bg-ink-2 p-6";
  const h2 = "text-xs uppercase tracking-[0.2em] text-smoke";
  const localized = (key: "notes" | "tagline" | "description", label: string, multiline = false, hint?: string) => (
    <div className="grid gap-4 md:grid-cols-2">
      {LANGS.map((l) => {
        const path = `${key}.${l.key}`;
        const v = p[key][l.key];
        const onChange = (x: string) => setP((s) => ({ ...s, [key]: { ...s[key], [l.key]: x } }));
        return (
          <div key={l.key} className="flex flex-col gap-1.5">
            <label htmlFor={path} className="text-xs text-smoke">{label} · {l.label}</label>
            {multiline ? (
              <textarea id={path} value={v} onChange={(e) => onChange(e.target.value)} rows={5} className={cls(path, "py-3")} />
            ) : (
              <input id={path} value={v} onChange={(e) => onChange(e.target.value)} className={cls(path)} />
            )}
            {errText(path) || (hint && <span className="text-xs text-ash">{hint}</span>)}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="flex flex-col gap-8">
      <section className={card}>
        <h2 className={h2}>Thông tin chung</h2>
        <div className="flex flex-wrap gap-8">
          <div className="grid min-w-0 flex-[1_1_480px] gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className="text-xs text-smoke">Tên sản phẩm</label>
              <input
                id="name"
                value={p.name}
                onChange={(e) => setP((s) => ({ ...s, name: e.target.value, slug: slugTouched ? s.slug : slugify(e.target.value) }))}
                className={cls("name")}
              />
              {errText("name")}
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="slug" className="text-xs text-smoke">Slug (đường dẫn)</label>
              <input id="slug" value={p.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} className={cls("slug", "font-mono text-sm")} />
              {errText("slug") || <span className="text-xs text-ash">{store.base}/products/{p.slug || "…"}{id && " · đổi slug sẽ làm hỏng link cũ đã chia sẻ"}</span>}
            </div>
            {!snack && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="mood" className="text-xs text-smoke">Tâm trạng (khối Gợi ý theo tâm trạng)</label>
                  <select id="mood" value={p.mood} onChange={(e) => set("mood", e.target.value as State["mood"])} className={cls("mood", "bg-ink")}>
                    {MOODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                  </select>
                </div>
              </>
            )}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="tint" className="text-xs text-smoke">{snack ? "Màu vị (nền hero, thẻ vị)" : "Màu sản phẩm (nền, viền)"}</label>
              <div className="flex items-center gap-3">
                <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(p.tint) ? p.tint : "#000000"} onChange={(e) => set("tint", e.target.value)} className="h-11 w-14 shrink-0 cursor-pointer border border-ivory/20 bg-transparent" aria-label="Chọn màu" />
                <input id="tint" value={p.tint} onChange={(e) => set("tint", e.target.value)} className={cls("tint", "font-mono text-sm")} />
              </div>
              {errText("tint")}
            </div>
            <label className="flex items-center gap-3 self-end pb-3 text-sm">
              <input type="checkbox" checked={p.active} onChange={(e) => set("active", e.target.checked)} className="h-5 w-5 accent-[#C8873A]" />
              Đang bán (hiện trên website)
            </label>
          </div>
          <div className="flex w-40 flex-col items-center gap-2">
            <ProductPhoto imageId={p.imageId} name={p.name || "Sản phẩm"} className="h-52 w-36 border border-ivory/10" />
            <span className="text-xs text-ash">Xem trước</span>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-smoke">{snack ? "Ảnh sản phẩm (gói / khoai)" : "Ảnh sản phẩm (chai)"}</span>
          <ImageField id="imageId" value={p.imageId} onChange={(v) => set("imageId", v)} error={err("imageId")} placeholderHint="Ảnh chụp thật của sản phẩm, nên dùng ảnh dọc hoặc vuông, nền sạch. Chưa có ảnh thì web hiện khung “Chưa có ảnh”." />
        </div>
      </section>

      <section className={card}>
        <h2 className={h2}>{sizeWord}, giá & tồn kho</h2>
        {errText("variants")}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs text-smoke">
              <tr>
                <th className="pb-2 font-normal">{sizeWord} ({store.unit})</th>
                <th className="pb-2 font-normal">Giá (VNĐ)</th>
                <th className="pb-2 font-normal">Tồn kho</th>
                <th className="pb-2 font-normal">SKU</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {p.variants.map((v, i) => (
                <tr key={v.id ?? `new-${i}`} className="align-top">
                  <td className="py-1.5 pr-3">
                    <input type="number" min={1} value={v.sizeMl} onChange={(e) => setVariant(i, { sizeMl: Number(e.target.value) })} className={cls(`variants.${i}.sizeMl`, "w-28")} aria-label={sizeWord} />
                    {errText(`variants.${i}.sizeMl`)}
                  </td>
                  <td className="py-1.5 pr-3">
                    <input type="number" min={0} step={1000} value={v.price} onChange={(e) => setVariant(i, { price: Number(e.target.value) })} className={cls(`variants.${i}.price`, "w-40")} aria-label="Giá" />
                    <span className="block pt-1 text-xs text-ash">{formatVnd(v.price || 0)}</span>
                    {errText(`variants.${i}.price`)}
                  </td>
                  <td className="py-1.5 pr-3">
                    <input type="number" min={0} value={v.stock} onChange={(e) => setVariant(i, { stock: Number(e.target.value) })} className={cls(`variants.${i}.stock`, "w-28")} aria-label="Tồn kho" />
                    {errText(`variants.${i}.stock`)}
                  </td>
                  <td className="py-1.5 pr-3 pt-4 font-mono text-xs text-ash">{v.sku ?? "tự tạo khi lưu"}</td>
                  <td className="py-1.5 text-right">
                    <button type="button" disabled={p.variants.length <= 1} onClick={() => set("variants", p.variants.filter((_, j) => j !== i))} className="border border-ivory/20 px-2.5 py-2 text-xs text-sand hover:border-red-400 hover:text-red-300 disabled:opacity-30">
                      Bỏ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {p.variants.length < 6 && (
          <button
            type="button"
            onClick={() => set("variants", [...p.variants, { sizeMl: Math.max(0, ...p.variants.map((v) => v.sizeMl)) + 50, price: 0, stock: 0 }])}
            className="btn-ghost min-h-10 w-fit px-4 text-xs"
          >
            + Thêm {sizeWord.toLowerCase()}
          </button>
        )}
        <p className="text-xs text-ash">{sizeWord} đã có đơn hàng không xoá được, hãy để tồn kho 0. Nếu có đơn mới trong lúc bạn sửa tồn kho, hệ thống sẽ báo để tránh ghi đè.</p>
      </section>

      <section className={card}>
        <h2 className={h2}>Nội dung</h2>
        {localized("tagline", "Câu giới thiệu ngắn", false, "Hiện dưới tên trên trang sản phẩm")}
        {snack
          ? localized("notes", "Hương vị chính", false, "Ví dụ: Ớt · Tỏi · Chanh. Hiện trên thẻ vị và kệ")
          : localized("notes", "Nốt hương chính", false, "Ví dụ: Trầm hương · Hổ phách · Khói gỗ")}
        {localized("description", "Mô tả", true)}
      </section>

      {!snack && <section className={card}>
        <h2 className={h2}>Tháp hương (để trống cả ba tầng thì trang sản phẩm ẩn phần này)</h2>
        {(["top", "heart", "base"] as const).map((tier) => (
          <div key={tier} className="grid gap-4 md:grid-cols-2">
            {LANGS.map((l) => {
              const path = `pyramid.${tier}.${l.key}`;
              return (
                <div key={l.key} className="flex flex-col gap-1.5">
                  <label htmlFor={path} className="text-xs text-smoke">{{ top: "Hương đầu", heart: "Hương giữa", base: "Hương cuối" }[tier]} · {l.label}</label>
                  <input id={path} value={p.pyramid[tier][l.key]} onChange={(e) => { const x = e.target.value; setP((s) => ({ ...s, pyramid: { ...s.pyramid, [tier]: { ...s.pyramid[tier], [l.key]: x } } })); }} className={cls(path)} />
                  {errText(path)}
                </div>
              );
            })}
          </div>
        ))}
      </section>}

      <div className="sticky bottom-0 flex flex-wrap items-center gap-4 border-t border-ivory/10 bg-ink py-4">
        <button type="button" onClick={save} disabled={pending} className="btn-primary">{pending ? "Đang lưu…" : id ? "Lưu sản phẩm" : "Tạo sản phẩm"}</button>
        {result?.message && !result.ok && <p role="alert" className="min-w-0 flex-1 border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200">{result.message}</p>}
        {id && (
          <form action={deleteProductAction} className="ml-auto">
            <input type="hidden" name="id" value={id} />
            <button onClick={(e) => !confirm(`Xoá hẳn “${p.name}”? Không thể hoàn tác.`) && e.preventDefault()} className="text-sm text-smoke hover:text-red-300">
              Xoá sản phẩm
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
