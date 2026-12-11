import Link from "next/link";
import { requireAdmin } from "@/lib/admin-guard";
import { formatDate } from "@/lib/format";
import { ensureSite, listPages, listTemplates, pageUrl } from "@/site/site";
import { getAdminStore } from "@/lib/admin-store";
import { storeBase } from "@/site/store-path";
import { PAGE_STATUS_LABEL } from "@/site/page-schema";
import { AdminShell } from "../../AdminShell";
import { deletePageAction, duplicatePageAction, setHomePageAction, setPageStatusAction } from "../actions";
import { AppearanceTabs, ConfirmButton } from "../ui";
import { CreatePageForm } from "./PageForms";

export default async function PagesPage({ searchParams }: { searchParams: Promise<{ error?: string; deleted?: string; home?: string }> }) {
  await requireAdmin();
  const store = await getAdminStore();
  await ensureSite(store.id); // lần đầu: chép bộ mẫu vào database để có trang thật mà sửa
  const [pages, templates, { error, deleted, home }] = await Promise.all([listPages(store.id), listTemplates(), searchParams]);
  const btn = "border border-ivory/20 px-2.5 py-1.5 text-xs text-sand hover:border-accent-light hover:text-accent-light";
  const url = (p: (typeof pages)[number]) => pageUrl(p);
  const base = storeBase(store.slug, "vi");
  const hidden = (name: string, value: string) => <input type="hidden" name={name} value={value} />;

  return (
    <AdminShell active="appearance">
      <h1 className="mb-6 font-display text-4xl">Giao diện <span className="font-sans text-base text-smoke">· {store.name}</span></h1>
      <AppearanceTabs active="pages" />
      {error && <p role="alert" className="mb-6 border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}
      {deleted && <p role="status" className="mb-6 border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">Đã xoá trang.</p>}
      {home && <p role="status" className="mb-6 border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">Đã đổi trang chủ. Website đã cập nhật.</p>}

      <p className="mb-4 text-sm text-smoke">
        Mỗi trang ghép từ các khối trong thư viện. Trang chủ của cửa hàng này hiện ở {base}; trang khác ở {base}/p/&lt;slug&gt;. Trang nháp chỉ admin xem trước được – dùng để chuẩn bị bố cục mới rồi đặt làm trang chủ khi sẵn sàng.
      </p>
      <div className="overflow-x-auto border border-ivory/10">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-ink-2 text-xs uppercase tracking-[0.15em] text-smoke">
            <tr>
              <th className="px-4 py-3 font-normal">Trang</th>
              <th className="px-4 py-3 font-normal">Đường dẫn</th>
              <th className="px-4 py-3 font-normal">Trạng thái</th>
              <th className="px-4 py-3 font-normal">Khối</th>
              <th className="px-4 py-3 font-normal">Sửa lần cuối</th>
              <th className="px-4 py-3 font-normal" />
            </tr>
          </thead>
          <tbody>
            {pages.map((p) => (
              <tr key={p.id} className="border-t border-ivory/10 align-top">
                <td className="px-4 py-3">
                  <Link href={`/admin/appearance/pages/${p.id}`} className="font-medium hover:text-accent-light">{p.title}</Link>
                  {p.isHome && <span className="ml-2 whitespace-nowrap border border-accent-light/50 px-1.5 text-[11px] text-accent-light">Trang chủ</span>}
                  <span className="block text-xs text-smoke">
                    {p.templateName ? `Template: ${p.templateName}` : "Tự do"}
                    {p.brand && ` · Thương hiệu: ${p.brand.name}`}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-sand">{url(p)}</td>
                <td className="px-4 py-3">
                  <span className={p.status === "PUBLISHED" ? "text-emerald-300" : "text-smoke"}>{PAGE_STATUS_LABEL[p.status]}</span>
                </td>
                <td className="px-4 py-3 text-sand">{p.sectionCount}</td>
                <td className="px-4 py-3 text-sand">{formatDate(p.updatedAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <Link href={`/admin/appearance/pages/${p.id}`} className={btn}>{p.templateId ? "Sửa nội dung" : "Sửa khối"}</Link>
                    <a href={url(p)} target="_blank" className={btn}>{p.status === "DRAFT" ? "Xem trước ↗" : "Xem ↗"}</a>
                    {!p.isHome && (
                      <form action={setPageStatusAction}>
                        {hidden("id", p.id)}
                        {hidden("status", p.status === "DRAFT" ? "PUBLISHED" : "DRAFT")}
                        <button className={btn}>{p.status === "DRAFT" ? "Xuất bản" : "Về nháp"}</button>
                      </form>
                    )}
                    {!p.isHome && (
                      <form action={setHomePageAction}>
                        {hidden("id", p.id)}
                        <ConfirmButton message={`Đặt “${p.title}” làm trang chủ? Trang sẽ được xuất bản và thay trang chủ hiện tại ngay lập tức. Menu header lấy theo trang chủ mới.`} className={btn}>
                          Đặt làm trang chủ
                        </ConfirmButton>
                      </form>
                    )}
                    <form action={duplicatePageAction}>
                      {hidden("id", p.id)}
                      <button className={btn}>Nhân bản</button>
                    </form>
                    {!p.isHome && (
                      <form action={deletePageAction}>
                        {hidden("id", p.id)}
                        <ConfirmButton message={`Xoá trang “${p.title}” và toàn bộ khối của nó? Không thể hoàn tác.`} className={`${btn} hover:!border-red-400 hover:!text-red-300`}>Xoá</ConfirmButton>
                      </form>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="mt-12 flex flex-col gap-5 border border-ivory/10 bg-ink-2 p-6">
        <h2 className="font-display text-2xl">Tạo trang mới</h2>
        <CreatePageForm pages={pages.map(({ id, title, isHome }) => ({ id, title, isHome }))} templates={templates.map(({ id, name }) => ({ id, name }))} base={base} />
        <p className="text-xs text-ash">Trang mới luôn ở trạng thái nháp.</p>
      </section>
    </AdminShell>
  );
}
