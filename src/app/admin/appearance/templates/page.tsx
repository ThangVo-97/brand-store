import Link from "next/link";
import { requireAdmin } from "@/lib/admin-guard";
import { formatDate } from "@/lib/format";
import { listPages, listTemplates } from "@/site/site";
import { getAdminStore } from "@/lib/admin-store";
import { TEMPLATE_PRESETS } from "@/site/presets/templates";
import { AdminShell } from "../../AdminShell";
import { deleteTemplateAction, duplicateTemplateAction } from "../template-actions";
import { AppearanceTabs, ConfirmButton } from "../ui";
import { CreateTemplateForm } from "./TemplateForms";

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<{ error?: string; deleted?: string }> }) {
  await requireAdmin();
  const [templates, pages, { error, deleted }] = await Promise.all([listTemplates(), listPages((await getAdminStore()).id), searchParams]);
  const btn = "border border-ivory/20 px-2.5 py-1.5 text-xs text-sand hover:border-accent-light hover:text-accent-light";

  return (
    <AdminShell active="appearance">
      <h1 className="mb-6 font-display text-4xl">Giao diện</h1>
      <AppearanceTabs active="templates" />
      {error && <p role="alert" className="mb-6 border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}
      {deleted && <p role="status" className="mb-6 border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">Đã xoá template.</p>}
      <p className="mb-4 text-sm text-smoke">
        Template giữ <strong className="text-sand">bố cục</strong> (các khối, thứ tự, nền, cột). Trang dùng template chỉ điền <strong className="text-sand">hình &amp; chữ</strong>. Sửa bố cục template → mọi trang dùng nó đổi theo.
      </p>

      <div className="overflow-x-auto border border-ivory/10">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-ink-2 text-xs uppercase tracking-[0.15em] text-smoke">
            <tr>
              <th className="px-4 py-3 font-normal">Template</th>
              <th className="px-4 py-3 font-normal">Khối</th>
              <th className="px-4 py-3 font-normal">Trang đang dùng</th>
              <th className="px-4 py-3 font-normal">Sửa lần cuối</th>
              <th className="px-4 py-3 font-normal" />
            </tr>
          </thead>
          <tbody>
            {templates.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-smoke">Chưa có template nào. Tạo từ template mẫu bên dưới.</td></tr>}
            {templates.map((t) => (
              <tr key={t.id} className="border-t border-ivory/10 align-top">
                <td className="px-4 py-3">
                  <Link href={`/admin/appearance/templates/${t.id}`} className="font-medium hover:text-accent-light">{t.name}</Link>
                  {t.description && <span className="block max-w-md text-xs text-smoke">{t.description}</span>}
                </td>
                <td className="px-4 py-3 text-sand">{t.slotCount}</td>
                <td className="px-4 py-3 text-sand">{t.pageCount}</td>
                <td className="px-4 py-3 text-sand">{formatDate(t.updatedAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <Link href={`/admin/appearance/templates/${t.id}`} className={btn}>Sửa bố cục</Link>
                    <form action={duplicateTemplateAction}>
                      <input type="hidden" name="id" value={t.id} />
                      <button className={btn}>Nhân bản</button>
                    </form>
                    <form action={deleteTemplateAction}>
                      <input type="hidden" name="id" value={t.id} />
                      <ConfirmButton message={`Xoá template “${t.name}”?`} className={`${btn} hover:!border-red-400 hover:!text-red-300`}>Xoá</ConfirmButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="mt-12 flex flex-col gap-5 border border-ivory/10 bg-ink-2 p-6">
        <h2 className="font-display text-2xl">Tạo template</h2>
        <CreateTemplateForm
          presets={Object.entries(TEMPLATE_PRESETS).map(([key, p]) => ({ key, name: p.name }))}
          pages={pages.map(({ id, title }) => ({ id, title }))}
        />
        <p className="text-xs text-ash">Tạo xong, vào Landing pages → Tạo trang mới → chọn template để làm trang cho từng hãng.</p>
      </section>
    </AdminShell>
  );
}
