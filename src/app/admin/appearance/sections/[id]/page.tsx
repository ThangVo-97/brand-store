import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";
import { getSections } from "@/site/site";
import { getDef } from "@/site/sections/library";
import { AdminShell } from "../../../AdminShell";
import { AppearanceTabs } from "../../ui";
import { SectionEditor } from "./SectionEditor";

export default async function SectionEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  await requireAdmin();
  const [{ id }, { new: isNew }] = await Promise.all([params, searchParams]);
  const section = (await getSections()).find((s) => s.id === id);
  if (!section) notFound();
  const def = getDef(section.type);

  return (
    <AdminShell active="appearance">
      <h1 className="mb-6 font-display text-4xl">Giao diện</h1>
      <AppearanceTabs active="sections" />
      <Link href="/admin/appearance/sections" className="text-sm text-smoke hover:text-accent-light">← Danh sách khối</Link>
      <h2 className="mb-1 mt-3 font-display text-3xl">{def.label}</h2>
      <p className="mb-8 text-sm text-smoke">{def.description}</p>
      {isNew && !section.enabled && (
        <p className="mb-6 border border-accent-light/40 bg-accent/10 px-4 py-3 text-sm text-accent-light">
          Khối mới đang ẩn. Sửa nội dung, lưu, rồi bấm “Hiện” ở danh sách khối để đưa lên trang chủ.
        </p>
      )}
      <SectionEditor
        key={section.id}
        id={section.id}
        type={section.type}
        enabled={section.enabled}
        initial={{ anchor: section.anchor, navLabelVi: section.navLabelVi, navLabelEn: section.navLabelEn, content: section.content }}
      />
    </AdminShell>
  );
}
