"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { getDef, isSectionType, sectionSchema, styleOverrideSchema, type SectionData } from "@/site/sections/library";
import { objectSchema } from "@/site/sections/fields";
import { getPage, getTemplateSlots, resolvePageSections, type TemplateContent } from "@/site/site";
import { Prisma } from "@/generated/prisma/client";
import { TEMPLATE_PRESETS } from "@/site/presets/templates";
import { pageBrandSchema } from "@/site/page-brand";
import type { FormResult } from "./actions";

const templatesUrl = "/admin/appearance/templates";
const templateUrl = (id: string) => `${templatesUrl}/${id}`;
const refresh = () => revalidatePath("/", "layout");

function zodErrors(error: z.ZodError, prefix = "") {
  const out: Record<string, string> = {};
  for (const i of error.issues) out[prefix + i.path.join(".")] ??= i.message;
  return out;
}

const slotRow = (templateId: string, s: SectionData, sortOrder: number) => ({
  templateId,
  type: s.type,
  sortOrder,
  enabled: s.enabled,
  anchor: s.anchor || null,
  navLabelVi: s.navLabelVi || null,
  navLabelEn: s.navLabelEn || null,
  content: s.content as object,
});

/* ── Template ──────────────────────────────────────────────── */

const templateMeta = z.object({
  name: z.string().trim().min(1, "Không được để trống").max(80),
  description: z.string().trim().max(400).default(""),
});

/**
 * Tạo template: trống, từ template mẫu có sẵn ("preset:<key>"),
 * hoặc từ bố cục một trang ("page:<id>") – nội dung hiện tại của trang thành nội dung mẫu.
 */
export async function createTemplateAction(fd: FormData): Promise<FormResult> {
  await requireAdmin();
  const meta = templateMeta.safeParse({ name: fd.get("name"), description: fd.get("description") ?? "" });
  if (!meta.success) return { errors: zodErrors(meta.error), message: "Còn ô chưa hợp lệ." };
  const from = String(fd.get("from") ?? "");
  let slots: SectionData[] = [];
  if (from.startsWith("preset:")) {
    const preset = TEMPLATE_PRESETS[from.slice(7)];
    if (!preset) return { message: "Không tìm thấy template mẫu." };
    slots = preset.slots();
  } else if (from.startsWith("page:")) {
    slots = (await resolvePageSections(from.slice(5))).map(({ type, enabled, anchor, navLabelVi, navLabelEn, content }) => ({ type, enabled, anchor, navLabelVi, navLabelEn, content }));
  }
  const t = await prisma.$transaction(async (tx) => {
    const t = await tx.landingTemplate.create({ data: meta.data });
    await tx.templateSlot.createMany({ data: slots.map((s, i) => slotRow(t.id, s, i)) });
    return t;
  });
  refresh();
  redirect(`${templateUrl(t.id)}?created=1`);
}

export async function saveTemplateMetaAction(id: string, payload: unknown): Promise<FormResult> {
  await requireAdmin();
  const meta = templateMeta.safeParse(payload);
  if (!meta.success) return { errors: zodErrors(meta.error), message: "Còn ô chưa hợp lệ." };
  await prisma.landingTemplate.update({ where: { id }, data: meta.data });
  refresh();
  return { ok: true, message: "Đã lưu." };
}

export async function duplicateTemplateAction(fd: FormData) {
  await requireAdmin();
  const src = await prisma.landingTemplate.findUniqueOrThrow({ where: { id: String(fd.get("id")) }, include: { slots: true } });
  // Trang dùng template cũ lưu nội dung theo id khối, bản sao có id khối mới nên không ảnh hưởng gì
  const t = await prisma.$transaction(async (tx) => {
    const t = await tx.landingTemplate.create({ data: { name: `${src.name} (bản sao)`.slice(0, 80), description: src.description } });
    await tx.templateSlot.createMany({
      data: src.slots.map(({ type, sortOrder, enabled, anchor, navLabelVi, navLabelEn, content }) => ({ templateId: t.id, type, sortOrder, enabled, anchor, navLabelVi, navLabelEn, content: content ?? {} })),
    });
    return t;
  });
  refresh();
  redirect(templateUrl(t.id));
}

export async function deleteTemplateAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const used = await prisma.landingPage.count({ where: { templateId: id } });
  if (used > 0) redirect(`${templatesUrl}?error=${encodeURIComponent(`Template đang được ${used} trang dùng. Hãy xoá trang hoặc tách trang khỏi template trước.`)}`);
  await prisma.landingTemplate.delete({ where: { id } });
  refresh();
  redirect(`${templatesUrl}?deleted=1`);
}

/* ── Khối của template ─────────────────────────────────────── */

async function touchTemplate(id: string) {
  await prisma.landingTemplate.update({ where: { id }, data: { updatedAt: new Date() } });
}
async function slotIds(templateId: string) {
  return (await prisma.templateSlot.findMany({ where: { templateId }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], select: { id: true } })).map((s) => s.id);
}
async function writeSlotOrder(ids: string[]) {
  await prisma.$transaction(ids.map((id, sortOrder) => prisma.templateSlot.update({ where: { id }, data: { sortOrder } })));
}
async function anchorTaken(templateId: string, anchor: string, exceptId?: string) {
  if (!anchor) return false;
  return Boolean(await prisma.templateSlot.findFirst({ where: { templateId, anchor, ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { id: true } }));
}

export async function addSlotAction(fd: FormData) {
  await requireAdmin();
  const type = String(fd.get("type"));
  const templateId = String(fd.get("templateId"));
  if (!isSectionType(type)) throw new Error("Unknown section type");
  const def = getDef(type);
  const anchor = def.defaultAnchor && !(await anchorTaken(templateId, def.defaultAnchor)) ? def.defaultAnchor : null;
  const last = await prisma.templateSlot.aggregate({ where: { templateId }, _max: { sortOrder: true } });
  const created = await prisma.templateSlot.create({
    // Thêm ở trạng thái ẩn: các trang đang dùng template không đột nhiên hiện khối trống
    data: { templateId, type, enabled: false, anchor, sortOrder: (last._max.sortOrder ?? -1) + 1, content: def.defaults as object },
  });
  await touchTemplate(templateId);
  refresh();
  redirect(`${templateUrl(templateId)}/slots/${created.id}?new=1`);
}

export async function moveSlotAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const { templateId } = await prisma.templateSlot.findUniqueOrThrow({ where: { id }, select: { templateId: true } });
  const ids = await slotIds(templateId);
  const i = ids.indexOf(id);
  const j = i + (fd.get("dir") === "up" ? -1 : 1);
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  await writeSlotOrder(ids);
  await touchTemplate(templateId);
  refresh();
}

export async function toggleSlotAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const s = await prisma.templateSlot.findUniqueOrThrow({ where: { id }, select: { enabled: true, templateId: true } });
  await prisma.templateSlot.update({ where: { id }, data: { enabled: !s.enabled } });
  await touchTemplate(s.templateId);
  refresh();
}

export async function duplicateSlotAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const s = await prisma.templateSlot.findUniqueOrThrow({ where: { id } });
  const copy = await prisma.templateSlot.create({
    data: { templateId: s.templateId, type: s.type, enabled: false, anchor: null, navLabelVi: null, navLabelEn: null, sortOrder: s.sortOrder, content: s.content ?? {} },
  });
  const ids = (await slotIds(s.templateId)).filter((x) => x !== copy.id);
  ids.splice(ids.indexOf(id) + 1, 0, copy.id);
  await writeSlotOrder(ids);
  await touchTemplate(s.templateId);
  refresh();
  redirect(`${templateUrl(s.templateId)}/slots/${copy.id}`);
}

export async function deleteSlotAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const s = await prisma.templateSlot.findUnique({ where: { id }, select: { templateId: true } });
  if (!s) redirect(templatesUrl);
  await prisma.templateSlot.delete({ where: { id } });
  await touchTemplate(s.templateId);
  refresh();
  redirect(templateUrl(s.templateId));
}

/** Lưu cài đặt + nội dung mẫu của một khối template */
export async function saveSlotAction(id: string, payload: unknown): Promise<FormResult> {
  await requireAdmin();
  const row = await prisma.templateSlot.findUnique({ where: { id }, select: { type: true, templateId: true } });
  if (!row || !isSectionType(row.type)) return { message: "Không tìm thấy khối (có thể đã bị xoá)." };
  const parsed = sectionSchema(row.type).safeParse(payload);
  if (!parsed.success) return { errors: zodErrors(parsed.error), message: "Còn ô chưa hợp lệ, xem các chỗ báo đỏ (kiểm tra cả hai ngôn ngữ)." };
  const { anchor, navLabelVi, navLabelEn, content } = parsed.data;
  if (await anchorTaken(row.templateId, anchor, id)) return { errors: { anchor: `Khối khác trong template đang dùng “${anchor}”` }, message: "Anchor bị trùng." };
  if ((navLabelVi || navLabelEn) && !anchor) return { errors: { anchor: "Cần anchor để menu biết link tới đâu" }, message: "Thiếu anchor." };
  await prisma.templateSlot.update({
    where: { id },
    data: { anchor: anchor || null, navLabelVi: navLabelVi || null, navLabelEn: navLabelEn || null, content: content as object },
  });
  await touchTemplate(row.templateId);
  refresh();
  return { ok: true, message: "Đã lưu. Mọi trang dùng template này đã cập nhật." };
}

/* ── Trang dùng template ───────────────────────────────────── */

/** Lưu hình + chữ của trang cho từng khối template. Lỗi trả về theo khoá "<slotId>.<vi|en>.<ô>" */
export async function savePageContentAction(pageId: string, payload: unknown): Promise<FormResult> {
  await requireAdmin();
  const page = await getPage(pageId);
  if (!page?.templateId) return { message: "Trang không dùng template." };
  const input = (payload && typeof payload === "object" ? payload : {}) as TemplateContent;
  const slots = await getTemplateSlots(page.templateId);
  const out: TemplateContent = {};
  const errors: Record<string, string> = {};
  for (const slot of slots) {
    const v = input[slot.id];
    if (!v) continue; // chưa điền → dùng nội dung mẫu, animation của template
    const entry: TemplateContent[string] = {};
    if (v.vi !== undefined || v.en !== undefined) {
      const schema = objectSchema(getDef(slot.type).fields);
      const vi = schema.safeParse(v.vi);
      const en = schema.safeParse(v.en);
      if (!vi.success) Object.assign(errors, zodErrors(vi.error, `${slot.id}.vi.`));
      if (!en.success) Object.assign(errors, zodErrors(en.error, `${slot.id}.en.`));
      if (vi.success && en.success) Object.assign(entry, { vi: vi.data as Record<string, unknown>, en: en.data as Record<string, unknown> });
    }
    if (v.style !== undefined) {
      // Animation riêng của trang cho khối hero
      const style = styleOverrideSchema(slot.type).safeParse(v.style);
      if (!style.success) Object.assign(errors, zodErrors(style.error, `${slot.id}.style.`));
      else entry.style = Object.fromEntries(Object.entries(style.data).filter(([, x]) => typeof x === "string")) as Record<string, string>;
    }
    if (Object.keys(entry).length) out[slot.id] = entry;
  }
  if (Object.keys(errors).length) return { errors, message: "Còn ô chưa hợp lệ, xem các chỗ báo đỏ (kiểm tra cả hai ngôn ngữ)." };
  await prisma.landingPage.update({ where: { id: pageId }, data: { templateContent: out as Prisma.InputJsonObject } });
  refresh();
  return { ok: true, message: "Đã lưu nội dung trang." };
}

/** Tách trang khỏi template: chép bố cục + nội dung hiện tại thành khối riêng của trang */
export async function detachPageAction(fd: FormData) {
  await requireAdmin();
  const pageId = String(fd.get("id"));
  const sections = await resolvePageSections(pageId);
  await prisma.$transaction(async (tx) => {
    await tx.landingSection.deleteMany({ where: { pageId } });
    await tx.landingSection.createMany({
      data: sections.map((s, sortOrder) => ({ pageId, type: s.type, sortOrder, enabled: s.enabled, anchor: s.anchor || null, navLabelVi: s.navLabelVi || null, navLabelEn: s.navLabelEn || null, content: s.content as object })),
    });
    await tx.landingPage.update({ where: { id: pageId }, data: { templateId: null, templateContent: {} } });
  });
  refresh();
  redirect(`/admin/appearance/pages/${pageId}?detached=1`);
}

/** Thương hiệu riêng của trang (null → dùng thương hiệu chung) */
export async function savePageBrandAction(pageId: string, payload: unknown): Promise<FormResult> {
  await requireAdmin();
  const page = await getPage(pageId);
  if (!page) return { message: "Không tìm thấy trang." };
  if (payload === null) {
    await prisma.landingPage.update({ where: { id: pageId }, data: { brand: Prisma.DbNull } });
    refresh();
    return { ok: true, message: "Trang dùng lại thương hiệu chung." };
  }
  const parsed = pageBrandSchema.safeParse(payload);
  if (!parsed.success) return { errors: zodErrors(parsed.error), message: "Còn ô chưa hợp lệ, xem các chỗ báo đỏ." };
  await prisma.landingPage.update({ where: { id: pageId }, data: { brand: parsed.data } });
  refresh();
  return { ok: true, message: "Đã lưu thương hiệu của trang." };
}
