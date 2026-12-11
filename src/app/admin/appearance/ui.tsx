"use client";

import Link from "next/link";

export function AppearanceTabs({ active }: { active: "brand" | "pages" | "templates" | "detail" }) {
  const tab = (href: string, label: string, on: boolean) => (
    <Link href={href} className={`border-b-2 px-1 pb-3 text-sm ${on ? "border-accent-light text-ivory" : "border-transparent text-smoke hover:text-ivory"}`}>
      {label}
    </Link>
  );
  return (
    <nav className="mb-10 flex gap-8 border-b border-ivory/10">
      {tab("/admin/appearance", "Thương hiệu", active === "brand")}
      {tab("/admin/appearance/pages", "Landing pages", active === "pages")}
      {tab("/admin/appearance/templates", "Templates", active === "templates")}
      {tab("/admin/appearance/detail", "Trang chi tiết sản phẩm", active === "detail")}
    </nav>
  );
}

/** Nút submit hỏi xác nhận trước (xoá khối, thay toàn bộ thương hiệu…) */
export function ConfirmButton({ message, className, children }: { message: string; className?: string; children: React.ReactNode }) {
  return (
    <button className={className} onClick={(e) => !confirm(message) && e.preventDefault()}>
      {children}
    </button>
  );
}

export function Notice({ result }: { result?: { ok?: boolean; message?: string } }) {
  if (!result?.message) return null;
  return (
    <p role={result.ok ? "status" : "alert"} className={`border px-4 py-3 text-sm ${result.ok ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200" : "border-red-400/40 bg-red-400/10 text-red-200"}`}>
      {result.message}
    </p>
  );
}
