"use client";

import type { CSSProperties } from "react";

/**
 * Hiệu ứng "công đoạn sản xuất" dùng chung (hero phóng to + khối "Bên trong gói"):
 * thành phẩm, củ khoai, cắt lát, chiên, rắc vị, đóng gói. Keyframes fx-* trong globals.css.
 */
/** Hiệu ứng vào của chính tấm ảnh (đặt lên lớp bọc ảnh, đổi key để chạy lại) */
export function photoFxClass(effect: Effect) {
  if (effect === "potato") return "animate-[fx-roll_1.1s_cubic-bezier(.2,.9,.2,1)_both]";
  if (effect === "pack") return "animate-[fx-squeeze_1s_cubic-bezier(.3,1.4,.4,1)_both]";
  if (effect === "drop") return "animate-[fx-ripple_1.4s_0.45s_ease-out_both]";
  if (effect === "flavor") return "animate-[fx-zoom_1s_cubic-bezier(.2,.9,.2,1)_both]";
  return "";
}

export type Effect = "flavor" | "potato" | "slice" | "fry" | "season" | "pack" | "mist" | "bloom" | "amber" | "drop";

/** Biểu tượng nét cho từng loại công đoạn */
export const ICONS: Record<Effect, React.ReactNode> = {
  flavor: <path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2.5-5 .5 1.5 1.5 2.5 2.5 2.5-.5-2.5-.5-5 0-7.5Z" />,
  potato: <><ellipse cx="12" cy="12" rx="8" ry="6" transform="rotate(-20 12 12)" /><circle cx="9" cy="11" r=".6" /><circle cx="14" cy="13.5" r=".6" /><circle cx="14.5" cy="9.5" r=".6" /></>,
  slice: <><path d="M4 18 18 4l2 2L6 20Z" /><path d="M14 14l3 3M10 18l3 3" /></>,
  fry: <><path d="M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6Z" /><path d="M9 4c-1 1.5 1 2.5 0 4M13 3c-1 1.5 1 2.5 0 4" /></>,
  season: <><path d="M9 3h6v4l2 3v10H7V10l2-3Z" /><circle cx="10.5" cy="14" r=".7" /><circle cx="13.5" cy="16" r=".7" /><circle cx="12" cy="12" r=".7" /></>,
  mist: <><path d="M9 9h4v11H9Z" /><path d="M10 9V6h2v3M13 7h1" /><circle cx="17" cy="5" r=".7" /><circle cx="19" cy="7.5" r=".7" /><circle cx="17.5" cy="9.5" r=".7" /></>,
  bloom: <><circle cx="12" cy="12" r="2" /><path d="M12 10c-2-4 2-6 0-7 2 1 2 4 0 7M14 12c4-2 6 2 7 0-1 2-4 2-7 0M12 14c2 4-2 6 0 7-2-1-2-4 0-7M10 12c-4 2-6-2-7 0 1-2 4-2 7 0" /></>,
  amber: <><path d="M12 3l6 4v10l-6 4-6-4V7Z" /><path d="M12 8a4 4 0 1 0 4 4" /></>,
  drop: <><path d="M12 3c3 4 5 7 5 10a5 5 0 0 1-10 0c0-3 2-6 5-10Z" /><path d="M10 14a2 2 0 0 0 2 2" /></>,
  pack: <><path d="M6 4h12l-1 3v10l1 3H6l1-3V7Z" /><path d="M6 4l1.5 1.5L9 4l1.5 1.5L12 4l1.5 1.5L15 4l1.5 1.5L18 4" /></>,
};

/** Góc nhìn ảnh trong khung tròn cho từng công đoạn */
export const POSES: Record<Effect, { r: number; s: number; ox: number; oy: number }> = {
  flavor: { r: 0, s: 1, ox: 50, oy: 50 },
  potato: { r: -14, s: 1.25, ox: 35, oy: 40 },
  slice: { r: 12, s: 1.9, ox: 62, oy: 55 },
  fry: { r: -5, s: 1.4, ox: 40, oy: 70 },
  season: { r: 7, s: 1.55, ox: 55, oy: 35 },
  pack: { r: 0, s: 1.05, ox: 50, oy: 50 },
  mist: { r: -8, s: 1.3, ox: 40, oy: 30 },
  bloom: { r: 10, s: 1.5, ox: 55, oy: 45 },
  amber: { r: -4, s: 1.7, ox: 50, oy: 75 },
  drop: { r: 0, s: 1.2, ox: 50, oy: 50 },
};
export const asEffect = (v: string): Effect => (v in POSES ? (v as Effect) : "flavor");
const rnd = (i: number, n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
const q = (v: number) => Math.round(v * 100) / 100;

/**
 * HIỆU ỨNG CÔNG ĐOẠN: phủ lên ảnh tròn, chạy một lần mỗi khi chuyển tới công đoạn (key đổi → chạy lại).
 * Ảnh thật bên dưới vẫn giữ; lớp này chỉ là chuyển động: dao cắt, dầu sôi, gia vị rơi…
 */
export function StepFx({ effect, src, tint, grain = 1 }: { effect: Effect; src: string | null; tint: string; grain?: number }) {
  if (effect === "slice") {
    // ảnh tách thành các lát ngang trượt lệch nhau rồi khép lại, dao sáng lướt chéo qua
    const N = 7;
    return (
      <span aria-hidden className="pointer-events-none absolute inset-0">
        {src &&
          Array.from({ length: N }, (_, k) => (
            <span
              key={k}
              className="absolute inset-x-0 overflow-hidden animate-[fx-slice_1.2s_cubic-bezier(.2,.8,.2,1)_both]"
              style={{ top: `${q((k / N) * 100)}%`, height: `${q(100 / N + 0.3)}%`, "--dx": `${k % 2 ? 14 : -14}%`, animationDelay: `${q(0.18 + k * 0.03)}s`, boxShadow: "0 2px 0 rgba(255,250,240,0.9)" } as CSSProperties}
            >
              {/* cùng ảnh, cùng cách cắt khung (object-cover) như ảnh bên dưới, chỉ lộ một dải */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" draggable={false} className="absolute left-0 w-full max-w-none object-cover" style={{ top: `${-k * 100}%`, height: `${N * 100}%` }} />
            </span>
          ))}
        <span className="absolute left-1/2 top-1/2 h-[3px] w-[160%] -translate-x-1/2 -translate-y-1/2 rotate-[-18deg] animate-[fx-blade_0.7s_cubic-bezier(.6,0,.2,1)_both] bg-[#fffaf0] shadow-[0_0_18px_6px_rgba(255,250,240,0.8)]" />
      </span>
    );
  }
  if (effect === "fry") {
    // ánh vàng của chảo dầu + bong bóng nổi lên
    return (
      <span aria-hidden className="pointer-events-none absolute inset-0">
        <span className="absolute inset-0 animate-[fx-glow_1.8s_ease-out_both] bg-[radial-gradient(circle_at_50%_70%,rgba(255,196,60,0.75),rgba(230,120,20,0.35)_55%,transparent_80%)] mix-blend-overlay" />
        {Array.from({ length: 18 }, (_, k) => {
          const w = q((6 + rnd(k, 2) * 16) * Math.sqrt(grain));
          return (
            <span
              key={k}
              className="absolute bottom-0 animate-[fx-bubble_ease-in_both] rounded-full border-2 border-[#fff3c4]/80 bg-[#fff3c4]/15"
              style={{ left: `${q(8 + rnd(k, 1) * 84)}%`, width: w, height: w, animationDuration: `${q(0.9 + rnd(k, 3) * 0.9)}s`, animationDelay: `${q(rnd(k, 4) * 0.7)}s` }}
            />
          );
        })}
      </span>
    );
  }
  if (effect === "season") {
    // hạt gia vị rơi xoay (màu theo màu vị + đỏ ớt + vàng + trắng muối)
    const colors = [tint, "#e3261d", "#ffd23f", "#fffaf0", "#3d2a1c"];
    return (
      <span aria-hidden className="pointer-events-none absolute inset-0">
        {Array.from({ length: 46 }, (_, k) => {
          const w = q((1.5 + rnd(k, 2) * 3) * grain); // grain: cỡ hạt (khung đang phóng to thì để nhỏ)
          return (
            <span
              key={k}
              className="absolute top-0 animate-[fx-sprinkle_ease-in_both]"
              style={{ left: `${q(rnd(k, 1) * 100)}%`, width: w, height: q(w * (0.6 + rnd(k, 5))), background: colors[k % colors.length], borderRadius: k % 3 ? "40%" : "2px", animationDuration: `${q(0.8 + rnd(k, 3) * 0.9)}s`, animationDelay: `${q(rnd(k, 4) * 0.8)}s`, "--r": `${Math.round((rnd(k, 6) - 0.5) * 720)}deg` } as CSSProperties}
            />
          );
        })}
      </span>
    );
  }
  if (effect === "potato") {
    // màu đất phủ rồi tan, ảnh lăn vào (xử lý ở lớp ảnh)
    return <span aria-hidden className="pointer-events-none absolute inset-0 animate-[fx-fade_1.2s_ease-out_both] bg-[radial-gradient(circle,rgba(150,100,50,0.55),rgba(80,50,25,0.8))]" />;
  }
  if (effect === "pack") {
    // mép hàn răng cưa trên + dưới, chớp sáng khi "bật" ra
    return (
      <span aria-hidden className="pointer-events-none absolute inset-0">
        <span className="absolute inset-0 animate-[fx-flash_0.9s_0.35s_ease-out_both] bg-[#fffaf0]" />
        {[0, 1].map((b) => (
          <span key={b} className={`absolute inset-x-0 h-[14%] animate-[fx-crimp_1.3s_cubic-bezier(.2,.8,.2,1)_both] bg-[repeating-linear-gradient(90deg,rgba(255,250,240,0.95)_0_6px,rgba(255,250,240,0.55)_6px_12px)] ${b ? "bottom-0" : "top-0"}`} style={{ "--dy": b ? "100%" : "-100%" } as CSSProperties} />
        ))}
      </span>
    );
  }
  if (effect === "mist") {
    // sương nước hoa: hạt mịn mờ bay chéo từ góc trái dưới lên phải, kèm làn sương trắng lướt qua
    return (
      <span aria-hidden className="pointer-events-none absolute inset-0">
        <span className="absolute -inset-1/4 animate-[fx-haze_1.6s_ease-out_both] bg-[radial-gradient(ellipse_at_30%_70%,rgba(255,255,255,0.55),transparent_60%)] blur-md" />
        {Array.from({ length: 40 }, (_, k) => {
          const w = q((2 + rnd(k, 2) * 5) * Math.sqrt(grain));
          return (
            <span
              key={k}
              className="absolute left-0 top-full animate-[fx-mist_ease-out_both] rounded-full bg-white/80 blur-[1px]"
              style={{ width: w, height: w, "--tx": `${q(40 + rnd(k, 1) * 120)}%`, "--ty": `${q(-(40 + rnd(k, 3) * 110))}%`, animationDuration: `${q(0.9 + rnd(k, 4) * 0.9)}s`, animationDelay: `${q(rnd(k, 5) * 0.5)}s`, left: `${q(rnd(k, 6) * 30)}%` } as CSSProperties}
            />
          );
        })}
      </span>
    );
  }
  if (effect === "bloom") {
    // cánh hoa rơi chậm, xoay, đung đưa
    const colors = ["#f7c6d0", "#f2a7b8", "#fff0f3", "#e88aa0"];
    return (
      <span aria-hidden className="pointer-events-none absolute inset-0">
        {Array.from({ length: 16 }, (_, k) => {
          const w = q((10 + rnd(k, 2) * 14) * Math.sqrt(grain));
          return (
            <span
              key={k}
              className="absolute top-0 animate-[fx-petal_ease-in_both] rounded-[60%_0_60%_0] shadow-sm"
              style={{ left: `${q(rnd(k, 1) * 95)}%`, width: w, height: q(w * 0.7), background: colors[k % colors.length], animationDuration: `${q(1.3 + rnd(k, 3) * 1.1)}s`, animationDelay: `${q(rnd(k, 4) * 0.7)}s`, "--r": `${Math.round((rnd(k, 5) - 0.5) * 540)}deg`, "--sx": `${Math.round((rnd(k, 6) - 0.5) * 80)}px` } as CSSProperties}
            />
          );
        })}
      </span>
    );
  }
  if (effect === "amber") {
    // quầng hổ phách ấm xoáy chậm rồi tan
    return (
      <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="absolute -inset-1/4 animate-[fx-swirl_1.8s_ease-out_both] bg-[conic-gradient(from_0deg,rgba(214,140,40,0.55),rgba(120,60,10,0.25),rgba(255,200,110,0.55),rgba(120,60,10,0.25),rgba(214,140,40,0.55))] mix-blend-overlay blur-xl" />
        <span className="absolute inset-0 animate-[fx-glow_1.8s_ease-out_both] bg-[radial-gradient(circle,rgba(255,190,90,0.5),transparent_70%)]" />
      </span>
    );
  }
  if (effect === "drop") {
    // một giọt rơi xuống giữa rồi gợn sóng toả ra
    return (
      <span aria-hidden className="pointer-events-none absolute inset-0">
        <span className="absolute left-1/2 top-0 h-[9%] w-[6%] -translate-x-1/2 animate-[fx-drop_0.55s_cubic-bezier(.5,0,1,.5)_both] rounded-[50%_50%_50%_50%/60%_60%_40%_40%] bg-white/85 shadow-[0_0_14px_rgba(255,255,255,0.8)]" />
        {[0, 1, 2].map((k) => (
          <span key={k} className="absolute left-1/2 top-1/2 aspect-square w-1/4 -translate-x-1/2 -translate-y-1/2 animate-[fx-ring_1.2s_ease-out_both] rounded-full border-2 border-white/80" style={{ animationDelay: `${0.5 + k * 0.18}s` }} />
        ))}
      </span>
    );
  }
  // thành phẩm: hai vòng sáng toả ra từ giữa
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {[0, 1].map((k) => (
        <span key={k} className="absolute left-1/2 top-1/2 aspect-square w-1/3 -translate-x-1/2 -translate-y-1/2 animate-[fx-ring_1.1s_ease-out_both] rounded-full border-[3px] border-[#fffaf0]" style={{ animationDelay: `${k * 0.18}s` }} />
      ))}
    </span>
  );
}

