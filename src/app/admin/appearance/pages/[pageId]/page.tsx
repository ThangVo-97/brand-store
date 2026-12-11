import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";
import { getBrand, getPage, getPageSections, getPageTemplateContent, getTemplateSlots, pageUrl } from "@/site/site";
import { PAGE_STATUS_LABEL } from "@/site/page-schema";
import { pageBrandFrom } from "@/site/page-brand";
import { AdminShell } from "../../../AdminShell";
import { addSectionAction, deleteSectionAction, duplicateSectionAction, moveSectionAction, toggleSectionAction } from "../../actions";
import { detachPageAction } from "../../template-actions";
import { AppearanceTabs, ConfirmButton } from "../../ui";
import { BlockLibrary, BlockList } from "../../BlockList";
import { PageMetaForm } from "../PageForms";
import { storeBase } from "@/site/store-path";
import { PageContentEditor } from "./PageContentEditor";
import { PageBrandForm } from "./PageBrandForm";

export default async function PageDetail({ params, searchParams }: { params: Promise<{ pageId: string }>; searchParams: Promise<{ created?: string; detached?: string; saved?: string }> }) {
  await requireAdmin();
  const [{ pageId }, { created, detached, saved }] = await Promise.all([params, searchParams]);
  const page = await getPage(pageId);
  if (!page) notFound();
  const publicUrl = pageUrl(page);
  const siteBrand = await getBrand(page.storeId);
  const h3 = "mb-4 mt-10 font-display text-2xl";

  return (
    <AdminShell active="appearance">
      <h1 className="mb-6 font-display text-4xl">Giao diện</h1>
      <AppearanceTabs active="pages" />
      <Link href="/admin/appearance/pages" className="text-sm text-smoke hover:text-accent-light">← Tất cả landing page</Link>
      <div className="mb-6 mt-3 flex flex-wrap items-end justify-between gap-4">
        <h2 className="flex flex-wrap items-center gap-3 font-display text-3xl">
          {page.title}
          {page.isHome && <span className="border border-accent-light/50 px-1.5 font-sans text-xs text-accent-light">Trang chủ</span>}
          <span className={`font-sans text-xs ${page.status === "PUBLISHED" ? "text-emerald-300" : "text-smoke"}`}>{PAGE_STATUS_LABEL[page.status]}</span>
        </h2>
        <a href={publicUrl} target="_blank" className="text-sm text-smoke hover:text-accent-light">{page.status === "DRAFT" ? "Xem trước" : "Xem"} {publicUrl} ↗</a>
      </div>
      {created && (
        <p role="status" className="mb-6 border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
          Đã tạo trang (nháp). {page.templateId ? "Điền hình & chữ cho từng khối bên dưới" : "Thêm/sửa khối"}, rồi xuất bản ở danh sách landing page.
        </p>
      )}
      {detached && <p role="status" className="mb-6 border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">Đã tách khỏi template. Trang giờ có khối riêng, sửa thoải mái.</p>}

      <div className="mb-4">
        <PageMetaForm
          base={storeBase(page.storeSlug, "vi")}
          key={page.id}
          id={page.id}
          isHome={page.isHome}
          initial={{ title: page.title, slug: page.slug, metaTitleVi: page.metaTitleVi, metaTitleEn: page.metaTitleEn, metaDescriptionVi: page.metaDescriptionVi, metaDescriptionEn: page.metaDescriptionEn }}
        />
      </div>

      {!page.isHome && (
        <details className="mb-4" open={Boolean(page.brand)}>
          <summary className="cursor-pointer border border-ivory/10 bg-ink-2 px-6 py-4 text-xs uppercase tracking-[0.2em] text-smoke">
            Thương hiệu của trang {page.brand ? `· ${page.brand.name}` : "· đang dùng thương hiệu chung"}
          </summary>
          <PageBrandForm pageId={page.id} enabled={Boolean(page.brand)} initial={page.brand ?? pageBrandFrom(siteBrand)} />
        </details>
      )}

      {page.templateId ? (
        <TemplateContent pageId={page.id} templateId={page.templateId} templateName={page.templateName ?? ""} />
      ) : (
        <>
          <h3 className={h3}>Các khối</h3>
          <p className="mb-4 text-sm text-smoke">
            Trang tự do: tự thêm/bớt khối. {page.isHome ? "Khối có nhãn menu sẽ hiện trên header và chân trang." : page.brand ? "Khối có nhãn menu hiện trên header của trang." : "Menu header lấy từ trang chủ."}
          </p>
          <BlockList
            items={await getPageSections(page.id)}
            editHref={(id) => `/admin/appearance/pages/${page.id}/sections/${id}`}
            actions={{ move: moveSectionAction, toggle: toggleSectionAction, duplicate: duplicateSectionAction, remove: deleteSectionAction }}
            showNav={page.isHome || Boolean(page.brand)}
            emptyText="Trang chưa có khối nào. Thêm từ thư viện bên dưới."
            savedId={saved}
          />
          <BlockLibrary add={addSectionAction} hidden={{ pageId: page.id }} note="Khối mới được thêm vào cuối trang ở trạng thái ẩn, sửa nội dung xong thì bấm “Hiện”." />
        </>
      )}
    </AdminShell>
  );
}

async function TemplateContent({ pageId, templateId, templateName }: { pageId: string; templateId: string; templateName: string }) {
  const [slots, content] = await Promise.all([getTemplateSlots(templateId), getPageTemplateContent(pageId)]);
  return (
    <>
      <div className="mb-6 mt-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl">Hình &amp; chữ</h3>
          <p className="mt-1 text-sm text-smoke">
            Bố cục lấy từ template <Link href={`/admin/appearance/templates/${templateId}`} className="text-accent-light hover:text-ivory">{templateName}</Link> – muốn thêm/bớt hay đổi thứ tự khối thì sửa ở template.
          </p>
        </div>
        <form action={detachPageAction}>
          <input type="hidden" name="id" value={pageId} />
          <ConfirmButton message="Tách trang khỏi template? Trang sẽ có khối riêng (giữ nguyên hình & chữ hiện tại) và không đổi theo template nữa." className="text-xs text-smoke hover:text-accent-light">
            Tách khỏi template
          </ConfirmButton>
        </form>
      </div>
      <PageContentEditor
        pageId={pageId}
        slots={slots.map((s) => ({
          id: s.id,
          type: s.type,
          enabled: s.enabled,
          anchor: s.anchor,
          defaults: { vi: s.content.vi, en: s.content.en },
          templateStyle: Object.fromEntries(Object.entries(s.content.settings).filter(([, v]) => typeof v === "string")) as Record<string, string>,
        }))}
        initial={content}
      />
    </>
  );
}
