import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";
import { getTemplate, getTemplateSlots } from "@/site/site";
import { PAGE_STATUS_LABEL } from "@/site/page-schema";
import { AdminShell } from "../../../AdminShell";
import { addSlotAction, deleteSlotAction, duplicateSlotAction, moveSlotAction, toggleSlotAction } from "../../template-actions";
import { AppearanceTabs } from "../../ui";
import { BlockLibrary, BlockList } from "../../BlockList";
import { TemplateMetaForm } from "../TemplateForms";

export default async function TemplateDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string; saved?: string }> }) {
  await requireAdmin();
  const [{ id }, { created, saved }] = await Promise.all([params, searchParams]);
  const template = await getTemplate(id);
  if (!template) notFound();
  const slots = await getTemplateSlots(template.id);

  return (
    <AdminShell active="appearance">
      <h1 className="mb-6 font-display text-4xl">Giao diện</h1>
      <AppearanceTabs active="templates" />
      <Link href="/admin/appearance/templates" className="text-sm text-smoke hover:text-accent-light">← Tất cả template</Link>
      <h2 className="mb-6 mt-3 font-display text-3xl">{template.name}</h2>
      {created && <p role="status" className="mb-6 border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">Đã tạo template. Sắp xếp khối, chỉnh nền/cột, rồi tạo trang dùng template này.</p>}

      <TemplateMetaForm id={template.id} initial={{ name: template.name, description: template.description }} />

      <section className="mt-8 border border-ivory/10 bg-ink-2 p-6">
        <h3 className="mb-3 text-xs uppercase tracking-[0.2em] text-smoke">Trang đang dùng template ({template.pages.length})</h3>
        {template.pages.length === 0 ? (
          <p className="text-sm text-smoke">Chưa có trang nào. Vào <Link href="/admin/appearance/pages" className="text-accent-light">Landing pages</Link> → Tạo trang mới → chọn template này.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {template.pages.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/appearance/pages/${p.id}`} className="inline-block border border-ivory/20 px-3 py-1.5 text-sm text-sand hover:border-accent-light hover:text-accent-light">
                  {p.title} <span className="text-xs text-ash">· {p.store.name} · {PAGE_STATUS_LABEL[p.status]}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {template.pages.length > 0 && <p className="mt-3 text-xs text-amber-300">Thêm, bớt, ẩn hay đổi thứ tự khối ở đây sẽ đổi ngay {template.pages.length} trang trên.</p>}
      </section>

      <h3 className="mb-4 mt-10 font-display text-2xl">Bố cục</h3>
      <BlockList
        items={slots}
        editHref={(slotId) => `/admin/appearance/templates/${template.id}/slots/${slotId}`}
        actions={{ move: moveSlotAction, toggle: toggleSlotAction, duplicate: duplicateSlotAction, remove: deleteSlotAction }}
        showNav
        emptyText="Template chưa có khối nào. Thêm từ thư viện bên dưới."
        savedId={saved}
        savedNote={template.pages.length > 0 ? `Đã lưu. ${template.pages.length} trang dùng template này đã cập nhật.` : "Đã lưu."}
      />
      <BlockLibrary add={addSlotAction} hidden={{ templateId: template.id }} note="Khối mới được thêm vào cuối ở trạng thái ẩn, để các trang đang dùng template không đột nhiên hiện khối trống." />
    </AdminShell>
  );
}
