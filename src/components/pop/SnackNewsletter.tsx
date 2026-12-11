"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { useBrand } from "@/site/BrandProvider";

type Text = { title: string; text: string; placeholder: string; success: string };

/** ĐĂNG KÝ NHẬN TIN: nền đỏ đậm, tiêu đề lớn, ô email tròn với nút mũi tên */
export function SnackNewsletter({ id, c, locale }: { id?: string; c: Text; locale: Locale }) {
  const { storeId } = useBrand();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "ok" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    const res = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, locale, storeId }) }).catch(() => null);
    setState(res?.ok ? "ok" : "error");
    if (res?.ok) setEmail("");
  }

  return (
    <section id={id} className="bg-[radial-gradient(circle_at_20%_10%,#b3140e,#4a0705_70%)] py-24 text-[#fffaf0] md:py-32">
      <div className="mx-auto grid max-w-[1400px] items-end gap-10 px-6 md:px-10 lg:grid-cols-[1.3fr_1fr]">
        <h2 className="font-display text-[clamp(52px,8vw,128px)] font-extrabold uppercase leading-[0.86] tracking-tight">{c.title}</h2>
        <div className="flex flex-col gap-6">
          {c.text && <p className="max-w-md text-[15px] leading-7 text-[#fffaf0]/80">{c.text}</p>}
          <form onSubmit={submit} className="flex items-center gap-2 border-b-2 border-[#fffaf0]/60 pb-2 focus-within:border-[#ffd23f]">
            <label htmlFor="snack-nl" className="sr-only">Email</label>
            <input
              id="snack-nl"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={c.placeholder}
              className="min-h-12 flex-1 bg-transparent text-lg text-[#fffaf0] placeholder:text-[#fffaf0]/50 focus:outline-none"
            />
            <button type="submit" disabled={state === "loading"} aria-label={locale === "vi" ? "Đăng ký" : "Subscribe"} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#fffaf0] text-xl text-[#4a0705] transition hover:scale-110 disabled:opacity-50">
              →
            </button>
          </form>
          <p role="status" className="min-h-5 font-mono text-[11px] uppercase tracking-[0.2em]">
            {state === "ok" && <span className="text-[#ffd23f]">{c.success}</span>}
            {state === "error" && <span className="text-[#ffb3a8]">{locale === "vi" ? "Email chưa hợp lệ, thử lại nhé." : "That email doesn't look right."}</span>}
          </p>
        </div>
      </div>
    </section>
  );
}
