import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";
import { getSlot, getTemplate } from "@/site/site";
import { getDef } from "@/site/sections/library";
import { AdminShell } from "../../../../../AdminShell";
import { AppearanceTabs } from "../../../../ui";
import { SectionEditor } from "../../../../pages/[pageId]/sections/[id]/SectionEditor";

export default async function SlotEditPage({ params, searchParams }: { params: Promise<{ id: string; slotId: string }>; searchParams: Promise<{ new?: string }> }) {
  await requireAdmin();
  const [{ id, slotId }, { new: isNew }] = await Promise.all([params, searchParams]);
  const [template, slot] = await Promise.all([getTemplate(id), getSlot(slotId)]);
  if (!template || !slot || slot.templateId !== template.id) notFound();
  const def = getDef(slot.type);

  return (
    <AdminShell active="appearance">
      <h1 className="mb-6 font-display text-4xl">Giao diện</h1>
      <AppearanceTabs active="templates" />
      <Link href={`/admin/appearance/templates/${template.id}`} className="text-sm text-smoke hover:text-accent-light">← {template.name}</Link>
      <h2 className="mb-1 mt-3 font-display text-3xl">{def.label}</h2>
      <p className="mb-8 text-sm text-smoke">{def.description}</p>
      {isNew && !slot.enabled && (
        <p className="mb-6 border border-accent-light/40 bg-accent/10 px-4 py-3 text-sm text-accent-light">
          Khối mới đang ẩn. Chỉnh cài đặt và nội dung mẫu, lưu, rồi bấm “Hiện” ở bố cục template.
        </p>
      )}
      <SectionEditor
        key={slot.id}
        id={slot.id}
        type={slot.type}
        enabled={slot.enabled}
        pagePath={null}
        backHref={`/admin/appearance/templates/${template.id}`}
        isHome={false}
        target="slot"
        initial={{ anchor: slot.anchor, navLabelVi: slot.navLabelVi, navLabelEn: slot.navLabelEn, content: slot.content }}
      />
    </AdminShell>
  );
}
