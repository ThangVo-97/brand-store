"use client";

import { useState, type CSSProperties } from "react";

type Option = { value: string; label: string; description?: string };
const d = (n: number) => ({ "--d": n }) as CSSProperties;
const w = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Hero thu nhỏ dùng đúng class ha-* như trang thật, nên xem trước = kết quả thật.
 * Đổi `key` để chạy lại hiệu ứng (khi rê chuột vào hoặc bấm "Xem lại").
 */
function Preview({ animation, run }: { animation: string; run: number }) {
  return (
    <div key={run} data-ha={animation} data-ha-preview aria-hidden className="relative flex h-32 gap-3 overflow-hidden bg-ink p-3">
      <div className="ha-copy flex min-w-0 flex-1 flex-col justify-center gap-1.5">
        <div className="ha-item h-1.5 w-10 bg-accent/70" style={d(0)} />
        <p className="ha-item ha-title font-display text-[17px] leading-[1.1] text-ivory" style={d(1)}>
          {["Ra", "mắt", "thế", "hệ"].map((t, i) => (
            <span key={i}>
              {i > 0 && " "}
              <span className="ha-wm"><span className="ha-word" style={w(i)}>{t}</span></span>
            </span>
          ))}{" "}
          <em className="text-accent"><span className="ha-wm"><span className="ha-word" style={w(4)}>mới</span></span></em>
        </p>
        <div className="ha-item flex flex-col gap-1" style={d(2)}>
          <div className="h-1 w-full bg-ivory/25" />
          <div className="h-1 w-3/4 bg-ivory/25" />
        </div>
        <div className="ha-item mt-1 h-3 w-12 bg-accent" style={d(3)} />
      </div>
      <div className="ha-media flex min-w-0 flex-1 items-center" style={d(1.5)}>
        <div className="ha-frame relative isolate h-full w-full">
          <div className="ha-img flex h-full w-full items-center justify-center">
            <div className="h-[70%] w-[45%] rounded-[3px] border border-ivory/30 bg-gradient-to-br from-ivory/60 via-accent/60 to-ink-3 shadow-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Thư viện hiệu ứng hero: chọn bằng thẻ có xem trước chuyển động */
export function HeroAnimationPicker({ id, label, options, value, onChange }: { id: string; label: string; options: Option[]; value: string; onChange: (v: string) => void }) {
  const [runs, setRuns] = useState<Record<string, number>>({});
  const replay = (v: string) => setRuns((r) => ({ ...r, [v]: (r[v] ?? 0) + 1 }));
  const current = value || options[0]?.value;
  return (
    <fieldset id={id} className="flex flex-col gap-2 sm:col-span-2 md:col-span-3">
      <legend className="mb-1.5 text-xs text-smoke">{label} – thư viện hiệu ứng hero</legend>
      <div role="radiogroup" aria-label={label} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {options.map((o) => {
          const on = o.value === current;
          return (
            <label
              key={o.value}
              onMouseEnter={() => replay(o.value)}
              className={`flex cursor-pointer flex-col border transition-colors ${on ? "border-accent-light bg-ink-2" : "border-ivory/15 hover:border-ivory/40"}`}
            >
              <Preview animation={o.value} run={runs[o.value] ?? 0} />
              <span className="flex flex-col gap-1 p-3">
                <span className="flex items-center gap-2 text-sm">
                  <input type="radio" name={id} value={o.value} checked={on} onChange={() => { onChange(o.value); replay(o.value); }} className="accent-[var(--color-accent)]" />
                  <span className={on ? "text-accent-light" : "text-ivory"}>{o.label}</span>
                </span>
                {o.description && <span className="text-xs leading-5 text-smoke">{o.description}</span>}
              </span>
            </label>
          );
        })}
      </div>
      <p className="text-xs text-ash">Rê chuột vào thẻ để xem lại. Ô xem trước giả lập chuột / cuộn trang cho hiệu ứng “Nghiêng theo chuột” và “Chiều sâu khi cuộn”.</p>
    </fieldset>
  );
}
