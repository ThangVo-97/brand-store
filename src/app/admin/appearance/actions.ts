"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { brandSchema } from "@/site/brand-schema";
import { ensureSite, replaceSite, saveBrand } from "@/site/site";
import { parseSiteFile } from "@/site/file";
import { PRESETS } from "@/site/presets";
import { importProducts } from "@/lib/admin-products";
import { getDef, isSectionType, sectionSchema } from "@/site/sections/library";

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
  await ensureSite();
  await saveBrand(parsed.data);
  refreshSite();
  return { ok: true, message: "Đã lưu. Website đã cập nhật." };
}

export async function importSiteAction(fd: FormData): Promise<FormResult> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { message: "Chưa chọn file." };
  if (file.size > 1_000_000) return { message: "File quá lớn (tối đa 1 MB)." };
  let raw: unknown;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    return { message: "File không phải JSON hợp lệ." };
  }
  const parsed = parseSiteFile(raw);
  if (!parsed.ok) return { message: parsed.error };
  const withProducts = fd.get("includeProducts") === "on";
  let productSummary: string | undefined;
  if (withProducts) {
    if (!parsed.products) return { message: "File này không có sản phẩm. Bỏ chọn “Nhập cả sản phẩm” để chỉ đổi giao diện." };
    // Sản phẩm trước: nếu lỗi thì giao diện chưa bị đổi
    const r = await importProducts(parsed.products);
    productSummary = `${r.created} sản phẩm mới, ${r.updated} cập nhật, ${r.hidden} ẩn đi`;
  }
  await replaceSite(parsed.brand, parsed.sections);
  refreshSite();
  return { ok: true, brandName: parsed.brand.name, productSummary };
}

export async function applyPresetAction(fd: FormData) {
  await requireAdmin();
  const preset = PRESETS[String(fd.get("preset"))];
  if (!preset) throw new Error("Unknown preset");
  await replaceSite(preset.brand, preset.sections);
  refreshSite();
  redirect(switchedUrl(preset.brand.name));
}

/* ── Khối landing page ─────────────────────────────────────── */

async function orderedIds() {
  return (await prisma.landingSection.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], select: { id: true } })).map((s) => s.id);
}

async function writeOrder(ids: string[]) {
  await prisma.$transaction(ids.map((id, sortOrder) => prisma.landingSection.update({ where: { id }, data: { sortOrder } })));
}

async function anchorTaken(anchor: string, exceptId?: string) {
  if (!anchor) return false;
  return Boolean(await prisma.landingSection.findFirst({ where: { anchor, ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { id: true } }));
}

export async function addSectionAction(fd: FormData) {
  await requireAdmin();
  const type = String(fd.get("type"));
  if (!isSectionType(type)) throw new Error("Unknown section type");
  await ensureSite();
  const def = getDef(type);
  const anchor = def.defaultAnchor && !(await anchorTaken(def.defaultAnchor)) ? def.defaultAnchor : null;
  const last = await prisma.landingSection.aggregate({ _max: { sortOrder: true } });
  const created = await prisma.landingSection.create({
    // Thêm ở trạng thái ẩn: sửa nội dung xong mới bật lên web
    data: { type, enabled: false, anchor, sortOrder: (last._max.sortOrder ?? -1) + 1, content: def.defaults as object },
  });
  refreshSite();
  redirect(`/admin/appearance/sections/${created.id}?new=1`);
}

export async function moveSectionAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const dir = fd.get("dir") === "up" ? -1 : 1;
  const ids = await orderedIds();
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  await writeOrder(ids);
  refreshSite();
}

export async function toggleSectionAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const s = await prisma.landingSection.findUniqueOrThrow({ where: { id }, select: { enabled: true } });
  await prisma.landingSection.update({ where: { id }, data: { enabled: !s.enabled } });
  refreshSite();
}

export async function duplicateSectionAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const s = await prisma.landingSection.findUniqueOrThrow({ where: { id } });
  const copy = await prisma.landingSection.create({
    data: { type: s.type, enabled: false, anchor: null, navLabelVi: null, navLabelEn: null, sortOrder: s.sortOrder, content: s.content ?? {} },
  });
  const ids = (await orderedIds()).filter((x) => x !== copy.id);
  ids.splice(ids.indexOf(id) + 1, 0, copy.id);
  await writeOrder(ids);
  refreshSite();
  redirect(`/admin/appearance/sections/${copy.id}`);
}

export async function deleteSectionAction(fd: FormData) {
  await requireAdmin();
  await prisma.landingSection.deleteMany({ where: { id: String(fd.get("id")) } });
  refreshSite();
  redirect("/admin/appearance/sections");
}

export async function saveSectionAction(id: string, payload: unknown): Promise<FormResult> {
  await requireAdmin();
  const row = await prisma.landingSection.findUnique({ where: { id }, select: { type: true } });
  if (!row || !isSectionType(row.type)) return { message: "Không tìm thấy khối (có thể đã bị xoá)." };
  const parsed = sectionSchema(row.type).safeParse(payload);
  if (!parsed.success) return { errors: zodErrors(parsed.error), message: "Còn ô chưa hợp lệ, xem các chỗ báo đỏ (kiểm tra cả hai ngôn ngữ)." };
  const { anchor, navLabelVi, navLabelEn, content } = parsed.data;
  if (await anchorTaken(anchor, id)) return { errors: { anchor: `Khối khác đang dùng “${anchor}”` }, message: "Anchor bị trùng." };
  if ((navLabelVi || navLabelEn) && !anchor) return { errors: { anchor: "Cần anchor để menu biết link tới đâu" }, message: "Thiếu anchor." };
  await prisma.landingSection.update({
    where: { id },
    data: { anchor: anchor || null, navLabelVi: navLabelVi || null, navLabelEn: navLabelEn || null, content: content as object },
  });
  refreshSite();
  return { ok: true, message: "Đã lưu." };
}
