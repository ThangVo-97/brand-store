"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { brandSchema } from "@/site/brand-schema";
import { ensureSite, getPage, replaceSite, saveBrand } from "@/site/site";
import { pageMetaSchema } from "@/site/page-schema";
import { PRESETS } from "@/site/presets";
import { getAdminStore } from "@/lib/admin-store";
import { getDef, isSectionType, sectionSchema } from "@/site/sections/library";
import { detailSchema, saveDetailContent, type DetailContent } from "@/site/detail";

export type FormResult = { ok?: boolean; message?: string; errors?: Record<string, string>; brandName?: string; productSummary?: string };

/** Storefront đọc DB mỗi lần tải; xoá thêm router cache phía trình duyệt */
function refreshSite() {
  revalidatePath("/", "layout");
}

function zodErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of error.issues) out[i.path.join(".")] ??= i.message;
  return out;
}

/** "colors.accent" = "#fff" → { colors: { accent: "#fff" } } */
function formToObject(fd: FormData) {
  const out: Record<string, unknown> = {};
  for (const [key, value] of fd.entries()) {
    if (typeof value !== "string") continue;
    const parts = key.split(".");
    let node = out as Record<string, unknown>;
    parts.slice(0, -1).forEach((p) => (node = (node[p] ??= {}) as Record<string, unknown>));
    node[parts[parts.length - 1]] = value;
  }
  return out;
}

/** Sau khi thay cả thương hiệu: v mới → form thương hiệu nạp lại giá trị mới */
function switchedUrl(name: string) {
  return `/admin/appearance?switched=${encodeURIComponent(name)}&v=${Date.now()}`;
}

/* ── Thương hiệu ───────────────────────────────────────────── */

export async function saveBrandAction(fd: FormData): Promise<FormResult> {
  await requireAdmin();
  const obj = formToObject(fd) as Record<string, unknown>;
  if (typeof obj.orderPrefix === "string") obj.orderPrefix = obj.orderPrefix.toUpperCase();
  const parsed = brandSchema.safeParse(obj);
  if (!parsed.success) return { errors: zodErrors(parsed.error), message: "Còn ô chưa hợp lệ, xem các chỗ báo đỏ." };
  const store = await getAdminStore();
  await ensureSite(store.id);
  await saveBrand(store.id, parsed.data);
  refreshSite();
  return { ok: true, message: "Đã lưu. Website đã cập nhật." };
}

export async function applyPresetAction(fd: FormData) {
  await requireAdmin();
  const preset = PRESETS[String(fd.get("preset"))];
  if (!preset) throw new Error("Unknown preset");
  await replaceSite((await getAdminStore()).id, preset.brand, preset.pages);
  refreshSite();
  redirect(switchedUrl(preset.brand.name));
}

/* ── Landing page ──────────────────────────────────────────── */

const pagesUrl = "/admin/appearance/pages";
const pageUrl = (id: string) => `${pagesUrl}/${id}`;
async function uniquePageSlug(storeId: string, base: string) {
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await prisma.landingPage.findUnique({ where: { storeId_slug: { storeId, slug } }, select: { id: true } }))) return slug;
  }
}

/** Tạo trang mới: trang trống hoặc nhân bản từ một trang có sẵn (luôn ở trạng thái nháp) */
export async function createPageAction(fd: FormData): Promise<FormResult> {
  await requireAdmin();
  // Trang mới thuộc cửa hàng đang chọn (nhân bản: cùng cửa hàng với trang gốc)
  const storeId = String(fd.get("storeId") ?? "") || (await getAdminStore()).id;
  await ensureSite(storeId);
  const meta = pageMetaSchema.pick({ title: true, slug: true }).safeParse({ title: fd.get("title"), slug: fd.get("slug") });
  if (!meta.success) {
    const errors: Record<string, string> = {};
    for (const i of meta.error.issues) errors[i.path.join(".")] ??= i.message;
    return { errors, message: "Còn ô chưa hợp lệ." };
  }
  if (await prisma.landingPage.findUnique({ where: { storeId_slug: { storeId, slug: meta.data.slug } }, select: { id: true } })) {
    return { errors: { slug: "Slug đã được trang khác dùng" }, message: "Slug bị trùng." };
  }
  // from: "" (trang trống) | "page:<id>" (bản sao) | "template:<id>" (liên kết template)
  const from = String(fd.get("from") ?? "");
  const templateId = from.startsWith("template:") ? from.slice(9) : null;
  const fromId = from.startsWith("page:") ? from.slice(5) : null;
  if (templateId && !(await prisma.landingTemplate.findUnique({ where: { id: templateId }, select: { id: true } }))) {
    return { message: "Không tìm thấy template." };
  }
  const id = await prisma.$transaction(async (tx) => {
    const source = fromId ? await tx.landingPage.findUnique({ where: { id: fromId }, include: { sections: true } }) : null;
    const page = await tx.landingPage.create({
      data: {
        ...meta.data,
        storeId,
        status: "DRAFT",
        templateId: templateId ?? source?.templateId ?? null,
        ...(source && {
          metaTitleVi: source.metaTitleVi,
          metaTitleEn: source.metaTitleEn,
          metaDescriptionVi: source.metaDescriptionVi,
          metaDescriptionEn: source.metaDescriptionEn,
          templateContent: source.templateContent ?? {},
          brand: source.brand ?? undefined,
        }),
      },
    });
    if (source && !source.templateId) {
      await tx.landingSection.createMany({
        data: source.sections.map(({ type, sortOrder, enabled, anchor, navLabelVi, navLabelEn, content }) => ({
          pageId: page.id,
          type,
          sortOrder,
          enabled,
          anchor,
          navLabelVi,
          navLabelEn,
          content: content ?? {},
        })),
      });
    }
    return page.id;
  });
  refreshSite();
  redirect(`${pageUrl(id)}?created=1`);
}

export async function savePageMetaAction(id: string, payload: unknown): Promise<FormResult> {
  await requireAdmin();
  const page = await getPage(id);
  if (!page) return { message: "Không tìm thấy trang (có thể đã bị xoá)." };
  const parsed = pageMetaSchema.omit({ status: true }).safeParse(payload);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[i.path.join(".")] ??= i.message;
    return { errors, message: "Còn ô chưa hợp lệ." };
  }
  const clash = await prisma.landingPage.findUnique({ where: { storeId_slug: { storeId: page.storeId, slug: parsed.data.slug } }, select: { id: true } });
  if (clash && clash.id !== id) return { errors: { slug: "Slug đã được trang khác dùng" }, message: "Slug bị trùng." };
  await prisma.landingPage.update({ where: { id }, data: parsed.data });
  refreshSite();
  return { ok: true, message: "Đã lưu thông tin trang." };
}

export async function setHomePageAction(fd: FormData) {
  await requireAdmin();
  const page = await getPage(String(fd.get("id")));
  if (!page) redirect(pagesUrl);
  await prisma.$transaction([
    // Trang chủ luôn phải đang chạy
    prisma.landingPage.update({ where: { id: page.id }, data: { status: "PUBLISHED" } }),
    prisma.store.update({ where: { id: page.storeId }, data: { homePageId: page.id } }),
  ]);
  refreshSite();
  redirect(`${pagesUrl}?home=1`);
}

export async function setPageStatusAction(fd: FormData) {
  await requireAdmin();
  const page = await getPage(String(fd.get("id")));
  if (!page) return;
  const status = fd.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
  if (page.isHome && status === "DRAFT") redirect(`${pagesUrl}?error=${encodeURIComponent("Không thể chuyển trang chủ về nháp. Hãy đặt trang khác làm trang chủ trước.")}`);
  await prisma.landingPage.update({ where: { id: page.id }, data: { status } });
  refreshSite();
}

export async function deletePageAction(fd: FormData) {
  await requireAdmin();
  const page = await getPage(String(fd.get("id")));
  if (!page) redirect(pagesUrl);
  if (page.isHome) redirect(`${pagesUrl}?error=${encodeURIComponent("Không xoá được trang chủ. Hãy đặt trang khác làm trang chủ trước.")}`);
  await prisma.landingPage.delete({ where: { id: page.id } });
  refreshSite();
  redirect(`${pagesUrl}?deleted=1`);
}

/** Nhân bản nhanh từ danh sách: "<tên> (bản sao)", slug tự đánh số */
export async function duplicatePageAction(fd: FormData) {
  await requireAdmin();
  const page = await getPage(String(fd.get("id")));
  if (!page) redirect(pagesUrl);
  const copy = new FormData();
  copy.set("title", `${page.title} (bản sao)`.slice(0, 80));
  copy.set("slug", await uniquePageSlug(page.storeId, `${page.slug}-ban-sao`.slice(0, 54)));
  copy.set("storeId", page.storeId);
  copy.set("from", `page:${page.id}`);
  await createPageAction(copy);
}

/* ── Khối của một trang ────────────────────────────────────── */

async function orderedIds(pageId: string) {
  return (await prisma.landingSection.findMany({ where: { pageId }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], select: { id: true } })).map((s) => s.id);
}

async function writeOrder(ids: string[]) {
  await prisma.$transaction(ids.map((id, sortOrder) => prisma.landingSection.update({ where: { id }, data: { sortOrder } })));
}

/** Anchor chỉ cần không trùng trong cùng một trang */
async function anchorTaken(pageId: string, anchor: string, exceptId?: string) {
  if (!anchor) return false;
  return Boolean(await prisma.landingSection.findFirst({ where: { pageId, anchor, ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { id: true } }));
}

/** Đánh dấu trang vừa được sửa (cột "Sửa lần cuối" trong danh sách trang) */
async function touchPage(pageId: string) {
  await prisma.landingPage.update({ where: { id: pageId }, data: { updatedAt: new Date() } });
}

async function sectionPageId(id: string) {
  return (await prisma.landingSection.findUniqueOrThrow({ where: { id }, select: { pageId: true } })).pageId;
}

export async function addSectionAction(fd: FormData) {
  await requireAdmin();
  const type = String(fd.get("type"));
  const pageId = String(fd.get("pageId"));
  if (!isSectionType(type)) throw new Error("Unknown section type");
  if (!(await getPage(pageId))) redirect(pagesUrl);
  const def = getDef(type);
  const anchor = def.defaultAnchor && !(await anchorTaken(pageId, def.defaultAnchor)) ? def.defaultAnchor : null;
  const last = await prisma.landingSection.aggregate({ where: { pageId }, _max: { sortOrder: true } });
  const created = await prisma.landingSection.create({
    // Thêm ở trạng thái ẩn: sửa nội dung xong mới bật lên web
    data: { pageId, type, enabled: false, anchor, sortOrder: (last._max.sortOrder ?? -1) + 1, content: def.defaults as object },
  });
  await touchPage(pageId);
  refreshSite();
  redirect(`${pageUrl(pageId)}/sections/${created.id}?new=1`);
}

export async function moveSectionAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const dir = fd.get("dir") === "up" ? -1 : 1;
  const pageId = await sectionPageId(id);
  const ids = await orderedIds(pageId);
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  await writeOrder(ids);
  await touchPage(pageId);
  refreshSite();
}

export async function toggleSectionAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const s = await prisma.landingSection.findUniqueOrThrow({ where: { id }, select: { enabled: true, pageId: true } });
  await prisma.landingSection.update({ where: { id }, data: { enabled: !s.enabled } });
  await touchPage(s.pageId);
  refreshSite();
}

export async function duplicateSectionAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const s = await prisma.landingSection.findUniqueOrThrow({ where: { id } });
  const copy = await prisma.landingSection.create({
    data: { pageId: s.pageId, type: s.type, enabled: false, anchor: null, navLabelVi: null, navLabelEn: null, sortOrder: s.sortOrder, content: s.content ?? {} },
  });
  const ids = (await orderedIds(s.pageId)).filter((x) => x !== copy.id);
  ids.splice(ids.indexOf(id) + 1, 0, copy.id);
  await writeOrder(ids);
  await touchPage(s.pageId);
  refreshSite();
  redirect(`${pageUrl(s.pageId)}/sections/${copy.id}`);
}

export async function deleteSectionAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const s = await prisma.landingSection.findUnique({ where: { id }, select: { pageId: true } });
  if (!s) redirect(pagesUrl);
  await prisma.landingSection.delete({ where: { id } });
  await touchPage(s.pageId);
  refreshSite();
  redirect(pageUrl(s.pageId));
}

export async function saveSectionAction(id: string, payload: unknown): Promise<FormResult> {
  await requireAdmin();
  const row = await prisma.landingSection.findUnique({ where: { id }, select: { type: true, pageId: true } });
  if (!row || !isSectionType(row.type)) return { message: "Không tìm thấy khối (có thể đã bị xoá)." };
  const parsed = sectionSchema(row.type).safeParse(payload);
  if (!parsed.success) return { errors: zodErrors(parsed.error), message: "Còn ô chưa hợp lệ, xem các chỗ báo đỏ (kiểm tra cả hai ngôn ngữ)." };
  const { anchor, navLabelVi, navLabelEn, content } = parsed.data;
  if (await anchorTaken(row.pageId, anchor, id)) return { errors: { anchor: `Khối khác trong trang này đang dùng “${anchor}”` }, message: "Anchor bị trùng." };
  if ((navLabelVi || navLabelEn) && !anchor) return { errors: { anchor: "Cần anchor để menu biết link tới đâu" }, message: "Thiếu anchor." };
  await prisma.landingSection.update({
    where: { id },
    data: { anchor: anchor || null, navLabelVi: navLabelVi || null, navLabelEn: navLabelEn || null, content: content as object },
  });
  await touchPage(row.pageId);
  refreshSite();
  return { ok: true, message: "Đã lưu." };
}

/* ── Trang chi tiết sản phẩm (thuộc tính vòng cung) ────────── */

export async function saveDetailAction(content: unknown): Promise<FormResult> {
  await requireAdmin();
  const parsed = detailSchema.safeParse(content);
  if (!parsed.success) return { errors: zodErrors(parsed.error), message: "Còn ô chưa hợp lệ, xem các chỗ báo đỏ." };
  const store = await getAdminStore();
  await saveDetailContent(store.id, parsed.data as DetailContent);
  refreshSite();
  return { ok: true, message: "Đã lưu. Trang chi tiết sản phẩm đã cập nhật." };
}
