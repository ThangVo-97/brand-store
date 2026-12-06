"use client";

import { useRef, useState } from "react";

type Item = { id: string; filename: string; size: number };

/** Ô chọn ảnh: tải lên, chọn lại ảnh đã tải, bỏ ảnh. Giá trị = id ảnh ("" = chưa có). */
export function ImageField({ id, value, onChange, error, placeholderHint }: { id: string; value: string; onChange: (v: string) => void; error?: string; placeholderHint?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [library, setLibrary] = useState<Item[] | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setMsg("");
    const fd = new FormData();
    fd.set("file", file);
    const res = await fetch("/admin/media", { method: "POST", body: fd }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setBusy(false);
    if (res?.ok && data.item) onChange(data.item.id);
    else setMsg(data.error ?? "Tải ảnh thất bại, thử lại.");
  }

  async function openLibrary() {
    if (library) return setLibrary(null);
    const res = await fetch("/admin/media").catch(() => null);
    setLibrary(res?.ok ? (await res.json()).items : []);
  }

  const btn = "border border-ivory/20 px-3 py-2 text-xs text-sand hover:border-accent-light hover:text-accent-light disabled:opacity-40";
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-4">
        <div className={`flex h-24 w-36 shrink-0 items-center justify-center overflow-hidden border bg-ink ${error ? "border-red-400" : "border-ivory/15"}`}>
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/media/${value}`} alt="" className="h-full w-full object-contain" />
          ) : (
            <span className="px-2 text-center text-[11px] text-ash">{placeholderHint ?? "Chưa có ảnh"}</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={input} id={id} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0]).finally(() => (e.target.value = ""))} />
          <button type="button" disabled={busy} onClick={() => input.current?.click()} className={btn}>{busy ? "Đang tải…" : value ? "Đổi ảnh" : "Tải ảnh lên"}</button>
          <button type="button" onClick={openLibrary} className={btn}>{library ? "Đóng thư viện" : "Chọn ảnh đã tải"}</button>
          {value && <button type="button" onClick={() => onChange("")} className={btn}>Bỏ ảnh</button>}
        </div>
      </div>
      {(msg || error) && <span className="text-xs text-red-300">{msg || error}</span>}
      {library && (
        <div className="grid max-h-72 grid-cols-3 gap-2 overflow-y-auto border border-ivory/10 bg-ink p-2 sm:grid-cols-5 lg:grid-cols-6">
          {library.length === 0 && <p className="col-span-full p-4 text-center text-xs text-smoke">Chưa có ảnh nào.</p>}
          {library.map((m) => (
            <button key={m.id} type="button" title={m.filename} onClick={() => { onChange(m.id); setLibrary(null); }}
              className={`aspect-square overflow-hidden border bg-ink-2 ${m.id === value ? "border-accent-light" : "border-ivory/10 hover:border-ivory/40"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/${m.id}`} alt={m.filename} loading="lazy" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
