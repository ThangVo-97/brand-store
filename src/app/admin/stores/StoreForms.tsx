"use client";

import { useActionState, useState } from "react";
import { slugify } from "@/lib/product-schema";
import { createStoreAction, saveStoreAction, type StoreFormResult } from "./actions";
import { Notice } from "../appearance/ui";

const err = (r: StoreFormResult | undefined, k: string) => r?.errors?.[k] && <span className="text-xs text-red-300">{r.errors[k]}</span>;
const cls = (r: StoreFormResult | undefined, k: string, extra = "") => `field min-h-11 ${extra} ${r?.errors?.[k] ? "border-red-400" : ""}`;

export function CreateStoreForm({ presets }: { presets: { key: string; label: string }[] }) {
  const [result, action, pending] = useActionState(createStoreAction, undefined);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [touched, setTouched] = useState(false);
  return (
    <form action={action} className="flex flex-col gap-5">
      <div className="grid gap-5 md:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="new-name" className="text-xs text-smoke">Tên cửa hàng (để admin nhận ra)</label>
          <input id="new-name" name="name" value={name} onChange={(e) => { setName(e.target.value); if (!touched) setSlug(slugify(e.target.value).slice(0, 40)); }} className={cls(result, "name")} />
          {err(result, "name")}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="new-slug" className="text-xs text-smoke">Đường dẫn</label>
          <input id="new-slug" name="slug" value={slug} onChange={(e) => { setTouched(true); setSlug(e.target.value); }} className={cls(result, "slug", "font-mono text-sm")} />
          {err(result, "slug") || <span className="text-xs text-ash">Web: /{slug || "…"}/vi</span>}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="new-preset" className="text-xs text-smoke">Bắt đầu từ bộ mẫu</label>
          <select id="new-preset" name="preset" defaultValue={presets[presets.length - 1]?.key} className={cls(result, "preset", "bg-ink")}>
            {presets.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
          </select>
          {err(result, "preset") || <span className="text-xs text-ash">Gồm thương hiệu, trang chủ và sản phẩm mẫu, sửa lại được hết.</span>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={pending} className="btn-primary min-h-11 px-6 text-xs">{pending ? "Đang tạo…" : "Tạo cửa hàng"}</button>
        {!result?.ok && <Notice result={result} />}
      </div>
    </form>
  );
}

export function StoreSettingsForm({ store }: { store: { id: string; name: string; slug: string | null; bundleQty: number; bundleDiscount: number } }) {
  const [result, action, pending] = useActionState(saveStoreAction, undefined);
  const main = !store.slug;
  const f = (k: string) => `${store.id}-${k}`;
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={store.id} />
      <div className="grid gap-4 md:grid-cols-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={f("name")} className="text-xs text-smoke">Tên</label>
          <input id={f("name")} name="name" defaultValue={store.name} className={cls(result, "name")} />
          {err(result, "name")}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={f("slug")} className="text-xs text-smoke">Đường dẫn</label>
          {main ? (
            <p className="field flex min-h-11 items-center font-mono text-sm text-ash">/vi (cửa hàng chính)</p>
          ) : (
            <input id={f("slug")} name="slug" defaultValue={store.slug ?? ""} className={cls(result, "slug", "font-mono text-sm")} />
          )}
          {err(result, "slug") || (!main && <span className="text-xs text-ash">Đổi đường dẫn làm hỏng link cũ đã chia sẻ.</span>)}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={f("qty")} className="text-xs text-smoke">Combo: số sản phẩm</label>
          <input id={f("qty")} name="bundleQty" type="number" min={2} max={9} defaultValue={store.bundleQty} className={cls(result, "bundleQty")} />
          {err(result, "bundleQty")}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={f("discount")} className="text-xs text-smoke">Combo: giảm mỗi combo (VNĐ)</label>
          <input id={f("discount")} name="bundleDiscount" type="number" min={0} step={1000} defaultValue={store.bundleDiscount} className={cls(result, "bundleDiscount")} />
          {err(result, "bundleDiscount") || <span className="text-xs text-ash">0 = tắt giảm giá combo.</span>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={pending} className="btn-ghost min-h-10 px-4 text-xs">{pending ? "Đang lưu…" : "Lưu"}</button>
        <Notice result={result} />
      </div>
    </form>
  );
}
