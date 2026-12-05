import Link from "next/link";
import { requireAdmin } from "@/lib/admin-guard";
import { ensureSite, getSections, type SectionRow } from "@/site/site";
import { SECTION_LIBRARY, SECTION_TYPES, getDef } from "@/site/sections/library";
import { AdminShell } from "../../AdminShell";
import { addSectionAction, deleteSectionAction, duplicateSectionAction, moveSectionAction, toggleSectionAction } from "../actions";
import { AppearanceTabs, ConfirmButton } from "../ui";

/** Dòng tóm tắt nội dung để dễ nhận ra khối trong danh sách */
function summary(s: SectionRow) {
  const c = s.content.vi as Record<string, unknown>;
  const first = [c.title, c.titleA, Array.isArray(c.items) && typeof c.items[0] === "string" ? (c.items as string[]).join(" · ") : null].find((v) => typeof v === "string" && v);
  return (first as string | undefined) ?? "";
}

/** Các link "#anchor" trong nội dung khối (nút hero, banner…) */
function hashLinks(v: unknown): string[] {
  if (typeof v === "string") return /^#[A-Za-z0-9_-]+$/.test(v) ? [v.slice(1)] : [];
  if (Array.isArray(v)) return v.flatMap(hashLinks);
  if (v && typeof v === "object") return Object.values(v).flatMap(hashLinks);
  return [];
}

export default async function SectionsPage() {
  await requireAdmin();
  // Lần đầu: chép bộ mẫu vào database để có khối thật mà sửa
  await ensureSite();
  const sections = await getSections();
  const liveAnchors = new Set(sections.filter((s) => s.enabled && s.anchor).map((s) => s.anchor));
  const deadLinks = (s: SectionRow) => [...new Set(hashLinks(s.content))].filter((a) => !liveAnchors.has(a));

  const btn = "border border-ivory/20 px-2.5 py-1.5 text-xs text-sand hover:border-accent-light hover:text-accent-light disabled:opacity-30";
  const act = (action: (fd: FormData) => Promise<void>, id: string, label: string, extra?: Record<string, string>, disabled?: boolean) => (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      {extra && Object.entries(extra).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <button disabled={disabled} className={btn} aria-label={label} title={label}>{label}</button>
    </form>
  );

  return (
    <AdminShell active="appearance">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl">Giao diện</h1>
        <a href="/vi" target="_blank" className="text-sm text-smoke hover:text-accent-light">Xem trang chủ ↗</a>
      </div>
      <AppearanceTabs active="sections" />

      <p className="mb-4 text-sm text-smoke">Các khối hiện trên trang chủ theo thứ tự từ trên xuống. Khối có nhãn menu sẽ hiện trên header và chân trang.</p>
      <ol className="flex flex-col gap-2">
        {sections.length === 0 && <li className="border border-dashed border-ivory/20 p-8 text-center text-sm text-smoke">Trang chủ chưa có khối nào. Thêm từ thư viện bên dưới.</li>}
        {sections.map((s, i) => (
          <li key={s.id} className={`flex flex-wrap items-center gap-4 border border-ivory/10 p-4 ${s.enabled ? "bg-ink-2" : "bg-ink opacity-60"}`}>
            <span className="w-6 text-center font-display text-xl text-ash">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-sm">
                <Link href={`/admin/appearance/sections/${s.id}`} className="font-medium hover:text-accent-light">{getDef(s.type).label}</Link>
                {s.anchor && <span className="font-mono text-xs text-ash">#{s.anchor}</span>}
                {s.navLabelVi && <span className="border border-accent-light/40 px-1.5 text-[11px] text-accent-light">menu: {s.navLabelVi}</span>}
                {!s.enabled && <span className="border border-ivory/20 px-1.5 text-[11px] text-smoke">đang ẩn</span>}
              </p>
              <p className="truncate text-xs text-smoke">{summary(s)}</p>
              {s.enabled && deadLinks(s).map((a) => (
                <p key={a} className="mt-1 text-xs text-amber-300">⚠ Có link tới #{a} nhưng không khối nào đang hiện có anchor này</p>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {act(moveSectionAction, s.id, "↑", { dir: "up" }, i === 0)}
              {act(moveSectionAction, s.id, "↓", { dir: "down" }, i === sections.length - 1)}
              {act(toggleSectionAction, s.id, s.enabled ? "Ẩn" : "Hiện")}
              <Link href={`/admin/appearance/sections/${s.id}`} className={btn}>Sửa</Link>
              {act(duplicateSectionAction, s.id, "Nhân bản")}
              <form action={deleteSectionAction}>
                <input type="hidden" name="id" value={s.id} />
                <ConfirmButton message={`Xoá khối “${getDef(s.type).label}”? Không thể hoàn tác.`} className={`${btn} hover:!border-red-400 hover:!text-red-300`}>Xoá</ConfirmButton>
              </form>
            </div>
          </li>
        ))}
      </ol>

      <h2 className="mb-2 mt-14 font-display text-3xl">Thư viện khối</h2>
      <p className="mb-6 text-sm text-smoke">Khối mới được thêm vào cuối trang ở trạng thái ẩn, sửa nội dung xong thì bấm “Hiện”.</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SECTION_TYPES.map((type) => (
          <form key={type} action={addSectionAction} className="flex flex-col gap-3 border border-ivory/10 bg-ink-2 p-5">
            <input type="hidden" name="type" value={type} />
            <h3 className="font-display text-xl">{SECTION_LIBRARY[type].label}</h3>
            <p className="flex-1 text-xs leading-6 text-smoke">{SECTION_LIBRARY[type].description}</p>
            <button className="btn-ghost min-h-9 w-fit px-3 text-xs">+ Thêm khối</button>
          </form>
        ))}
      </div>
    </AdminShell>
  );
}
