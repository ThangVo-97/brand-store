import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/i18n/config";
import type { Prisma } from "@/generated/prisma/client";
import { brandSchema, type BrandSettings } from "./brand-schema";
import { getDef, isSectionType, sectionSchema, styleOverrideSchema, type SectionData } from "./sections/library";
import type { TemplateContentData } from "./page-schema";
import { objectSchema } from "./sections/fields";
import { pageBrandSchema, type PageBrand } from "./page-brand";
import type { MediaData, PageData, PageMeta, TemplateData } from "./page-schema";
import { DEFAULT_PRESET } from "./presets";
import { SITE_FILE_FORMAT, type SiteFile } from "./file";

type Tx = Prisma.TransactionClient;
const SETTINGS_ID = "default";

export type SectionRow = SectionData & { id: string; pageId: string; sortOrder: number };
export type PageRow = PageMeta & {
  id: string;
  isHome: boolean;
  sectionCount: number;
  updatedAt: Date;
  templateId: string | null;
  templateName: string | null;
  /** Thương hiệu riêng (null → dùng thương hiệu chung) */
  brand: PageBrand | null;
};
export type SlotRow = SectionRow & { templateId: string };
/** Nội dung trang theo template: { [slotId]: { vi, en } } */
export type TemplateContent = TemplateContentData;

/* ── Thương hiệu ───────────────────────────────────────────── */

const getSettings = cache(() => prisma.siteSettings.findUnique({ where: { id: SETTINGS_ID } }));

/** Thương hiệu đang chạy. Chưa cài đặt hoặc dữ liệu hỏng → dùng bộ mẫu mặc định. */
export const getBrand = cache(async (): Promise<BrandSettings> => {
  const row = await getSettings();
  if (!row) return DEFAULT_PRESET.brand;
  const parsed = brandSchema.safeParse(row.brand);
  if (!parsed.success) {
    console.error("[site] brand settings invalid, using default preset", parsed.error.issues);
    return DEFAULT_PRESET.brand;
  }
  return parsed.data;
});

export async function saveBrand(brand: BrandSettings) {
  await prisma.siteSettings.upsert({ where: { id: SETTINGS_ID }, create: { id: SETTINGS_ID, brand }, update: { brand } });
}

/* ── Khối ──────────────────────────────────────────────────── */

type SectionDbRow = {
  id: string;
  pageId: string;
  type: string;
  sortOrder: number;
  enabled: boolean;
  anchor: string | null;
  navLabelVi: string | null;
  navLabelEn: string | null;
  content: unknown;
};

function toSection(row: SectionDbRow): SectionRow | null {
  if (!isSectionType(row.type)) {
    console.warn(`[site] unknown section type "${row.type}" (${row.id}), skipped`);
    return null;
  }
  const parsed = sectionSchema(row.type).safeParse({
    anchor: row.anchor ?? "",
    navLabelVi: row.navLabelVi ?? "",
    navLabelEn: row.navLabelEn ?? "",
    content: row.content,
  });
  if (!parsed.success) {
    console.warn(`[site] section ${row.id} (${row.type}) invalid, skipped`, parsed.error.issues);
    return null;
  }
  return { id: row.id, pageId: row.pageId, type: row.type, sortOrder: row.sortOrder, enabled: row.enabled, ...parsed.data } as SectionRow;
}

/** Các khối của một trang, theo thứ tự (gồm cả khối đang ẩn) */
export const getPageSections = cache(async (pageId: string): Promise<SectionRow[]> => {
  const rows = await prisma.landingSection.findMany({ where: { pageId }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  return rows.map(toSection).filter((s): s is SectionRow => s !== null);
});

export async function getSection(id: string) {
  const row = await prisma.landingSection.findUnique({ where: { id } });
  return row ? toSection(row) : null;
}

/** Khối của trang chủ. Chưa cài đặt → khối của bộ mẫu mặc định. */
export const getHomeSections = cache(async (): Promise<SectionRow[]> => {
  const settings = await getSettings();
  if (!settings) {
    const home = DEFAULT_PRESET.pages.find((p) => p.isHome)!;
    return home.sections.map((s, i) => ({ ...s, id: `preset-${i}`, pageId: "preset", sortOrder: i }));
  }
  return settings.homePageId ? resolvePageSections(settings.homePageId) : [];
});

export type NavItem = { href: string; label: string };

/** Menu header/footer: các khối đang bật của TRANG CHỦ có anchor và nhãn menu */
export async function getNav(locale: Locale): Promise<NavItem[]> {
  return (await getHomeSections()).flatMap((s) => {
    const label = locale === "vi" ? s.navLabelVi : s.navLabelEn;
    return s.enabled && s.anchor && label ? [{ href: `/${locale}#${s.anchor}`, label }] : [];
  });
}

/* ── Template ──────────────────────────────────────────────── */

/** Các khối của template (gồm cả khối đang ẩn); content.vi/en là nội dung mẫu */
export const getTemplateSlots = cache(async (templateId: string): Promise<SlotRow[]> => {
  const rows = await prisma.templateSlot.findMany({ where: { templateId }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  return rows.flatMap((r) => {
    const s = toSection({ ...r, pageId: "" });
    return s ? [{ ...s, templateId: r.templateId }] : [];
  });
});

export async function getSlot(id: string) {
  const r = await prisma.templateSlot.findUnique({ where: { id } });
  if (!r) return null;
  const s = toSection({ ...r, pageId: "" });
  return s ? ({ ...s, templateId: r.templateId } as SlotRow) : null;
}

export async function listTemplates() {
  const rows = await prisma.landingTemplate.findMany({
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { slots: true, pages: true } } },
  });
  return rows.map(({ _count, ...t }) => ({ ...t, slotCount: _count.slots, pageCount: _count.pages }));
}

export async function getTemplate(id: string) {
  return prisma.landingTemplate.findUnique({
    where: { id },
    include: { pages: { select: { id: true, title: true, slug: true, status: true }, orderBy: { updatedAt: "desc" } } },
  });
}

/** Nội dung trang cho một khối template: hợp lệ thì dùng, không thì về nội dung mẫu */
function slotContentFor(slot: SlotRow, content: TemplateContent[string] | undefined) {
  const schema = objectSchema(getDef(slot.type).fields);
  const pick = (locale: "vi" | "en") => {
    const parsed = content?.[locale] ? schema.safeParse(content[locale]) : null;
    return parsed?.success ? (parsed.data as Record<string, unknown>) : slot.content[locale];
  };
  return { settings: { ...slot.content.settings, ...pageStyle(slot.type, content?.style) }, vi: pick("vi"), en: pick("en") };
}

/** Animation riêng của trang cho khối hero (chỉ phần hợp lệ, bỏ ô trống) */
export function pageStyle(type: SectionRow["type"], style: unknown): Record<string, string> {
  if (!style) return {};
  const parsed = styleOverrideSchema(type).safeParse(style);
  if (!parsed.success) return {};
  return Object.fromEntries(Object.entries(parsed.data).filter(([, v]) => typeof v === "string")) as Record<string, string>;
}

export async function getPageTemplateContent(pageId: string): Promise<TemplateContent> {
  const row = await prisma.landingPage.findUnique({ where: { id: pageId }, select: { templateContent: true } });
  const v = row?.templateContent;
  return v && typeof v === "object" && !Array.isArray(v) ? (v as TemplateContent) : {};
}

/** Nội dung trang theo template, chỉ giữ phần hợp lệ của các khối còn tồn tại (dùng khi xuất file) */
async function validTemplateContent(pageId: string, templateId: string): Promise<TemplateContent> {
  const [slots, content] = await Promise.all([getTemplateSlots(templateId), getPageTemplateContent(pageId)]);
  const out: TemplateContent = {};
  for (const slot of slots) {
    const v = content[slot.id];
    if (!v) continue;
    const schema = objectSchema(getDef(slot.type).fields);
    const vi = schema.safeParse(v.vi);
    const en = schema.safeParse(v.en);
    const entry: TemplateContent[string] = {};
    if (vi.success && en.success) Object.assign(entry, { vi: vi.data as Record<string, unknown>, en: en.data as Record<string, unknown> });
    const style = pageStyle(slot.type, v.style);
    if (Object.keys(style).length) entry.style = style;
    if (Object.keys(entry).length) out[slot.id] = entry;
  }
  return out;
}

/** Các khối để hiển thị một trang: trang tự do → khối riêng; trang theo template → khối template + nội dung trang */
export const resolvePageSections = cache(async (pageId: string): Promise<SectionRow[]> => {
  const page = await prisma.landingPage.findUnique({ where: { id: pageId }, select: { templateId: true, templateContent: true } });
  if (!page) return [];
  if (!page.templateId) return getPageSections(pageId);
  const content = (page.templateContent ?? {}) as TemplateContent;
  return (await getTemplateSlots(page.templateId)).map((slot) => ({ ...slot, pageId, content: slotContentFor(slot, content[slot.id]) }));
});

/* ── Trang ─────────────────────────────────────────────────── */

const pageMetaSelect = {
  id: true,
  slug: true,
  title: true,
  status: true,
  metaTitleVi: true,
  metaTitleEn: true,
  metaDescriptionVi: true,
  metaDescriptionEn: true,
  updatedAt: true,
  templateId: true,
  brand: true,
  template: { select: { name: true, _count: { select: { slots: true } } } },
  _count: { select: { sections: true } },
} as const;

type PageDbRow = Prisma.LandingPageGetPayload<{ select: typeof pageMetaSelect }>;
const toPageRow = (p: PageDbRow, homeId: string | null | undefined): PageRow => {
  const { _count, template, brand, ...rest } = p;
  const parsedBrand = brand ? pageBrandSchema.safeParse(brand) : null;
  if (parsedBrand && !parsedBrand.success) console.warn(`[site] page ${p.id} brand invalid, ignored`, parsedBrand.error.issues);
  return {
    ...rest,
    isHome: p.id === homeId,
    sectionCount: template ? template._count.slots : _count.sections,
    templateName: template?.name ?? null,
    brand: parsedBrand?.success ? parsedBrand.data : null,
  };
};

/** Tất cả trang: trang chủ trước, rồi trang sửa gần nhất */
export async function listPages(): Promise<PageRow[]> {
  const [settings, pages] = await Promise.all([getSettings(), prisma.landingPage.findMany({ select: pageMetaSelect, orderBy: { updatedAt: "desc" } })]);
  return pages.map((p) => toPageRow(p, settings?.homePageId)).sort((a, b) => Number(b.isHome) - Number(a.isHome));
}

export async function getPage(id: string): Promise<PageRow | null> {
  const [settings, page] = await Promise.all([getSettings(), prisma.landingPage.findUnique({ where: { id }, select: pageMetaSelect })]);
  return page ? toPageRow(page, settings?.homePageId) : null;
}

export const getPageBySlug = cache(async (slug: string): Promise<PageRow | null> => {
  const [settings, page] = await Promise.all([getSettings(), prisma.landingPage.findUnique({ where: { slug }, select: pageMetaSelect })]);
  return page ? toPageRow(page, settings?.homePageId) : null;
});

/** Thông tin trang chủ (SEO riêng). Chưa cài đặt → null */
export const getHomePage = cache(async (): Promise<PageRow | null> => {
  const settings = await getSettings();
  return settings?.homePageId ? getPage(settings.homePageId) : null;
});

/* ── Ghi ───────────────────────────────────────────────────── */

function sectionRow(s: SectionData, sortOrder: number, pageId: string) {
  return {
    pageId,
    type: s.type,
    sortOrder,
    enabled: s.enabled,
    anchor: s.anchor || null,
    navLabelVi: s.navLabelVi || null,
    navLabelEn: s.navLabelEn || null,
    content: s.content as object,
  };
}

/** Tạo template (kèm khối). Trả về bảng khoá trong file → id mới, cho template và cho từng khối. */
async function createTemplates(tx: Tx, templates: TemplateData[]) {
  const templateIds = new Map<string, string>();
  const slotIds = new Map<string, string>();
  for (const t of templates) {
    const created = await tx.landingTemplate.create({ data: { name: t.name, description: t.description } });
    templateIds.set(t.key, created.id);
    for (const [i, s] of t.slots.entries()) {
      const slot = await tx.templateSlot.create({
        data: { templateId: created.id, type: s.type, sortOrder: i, enabled: s.enabled, anchor: s.anchor || null, navLabelVi: s.navLabelVi || null, navLabelEn: s.navLabelEn || null, content: s.content as object },
      });
      slotIds.set(s.key, slot.id);
    }
  }
  return { templateIds, slotIds };
}

/** Tạo các trang và đặt trang chủ. Dùng cho cài đặt lần đầu, nhập file, áp dụng bộ mẫu. */
async function createPages(tx: Tx, pages: PageData[], ids?: Awaited<ReturnType<typeof createTemplates>>) {
  let homeId: string | null = null;
  for (const { sections, isHome, template, templateContent, brand, ...meta } of pages) {
    const templateId = template ? ids?.templateIds.get(template) ?? null : null;
    const content = templateId && templateContent ? Object.fromEntries(Object.entries(templateContent).flatMap(([k, v]) => (ids?.slotIds.has(k) ? [[ids.slotIds.get(k)!, v]] : []))) : {};
    const page = await tx.landingPage.create({ data: { ...meta, templateId, templateContent: content as object, ...(brand && { brand }) } });
    if (!templateId) await tx.landingSection.createMany({ data: sections.map((s, i) => sectionRow(s, i, page.id)) });
    if (isHome) homeId = page.id;
  }
  await tx.siteSettings.update({ where: { id: SETTINGS_ID }, data: { homePageId: homeId } });
}

/** Đổi id ảnh cũ → id mới ở mọi chuỗi trong dữ liệu (logo, ảnh trong khối) */
function remap<T>(value: T, map: Map<string, string>): T {
  if (typeof value === "string") return (map.get(value) ?? value) as T;
  if (Array.isArray(value)) return value.map((v) => remap(v, map)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, remap(v, map)])) as T;
  return value;
}

/**
 * Lần đầu admin chỉnh giao diện: chép bộ mẫu vào database để có dữ liệu thật mà sửa.
 * An toàn khi gọi nhiều lần / song song.
 */
export async function ensureSite() {
  await prisma.$transaction(async (tx) => {
    const created = await tx.siteSettings.createMany({ data: [{ id: SETTINGS_ID, brand: DEFAULT_PRESET.brand }], skipDuplicates: true });
    if (created.count === 0) return;
    await createPages(tx, DEFAULT_PRESET.pages);
  });
}

/**
 * Thay toàn bộ thương hiệu + tất cả landing page + template (nhập file, áp dụng bộ mẫu).
 * Ảnh trong file được thêm mới (ảnh cũ giữ nguyên), id ảnh trong dữ liệu được đổi theo.
 */
export async function replaceSite(brand: BrandSettings, pages: PageData[], templates: TemplateData[] = [], media: MediaData[] = []) {
  await prisma.$transaction(
    async (tx) => {
      const mediaIds = new Map<string, string>();
      for (const m of media) {
        const data = Buffer.from(m.data, "base64");
        const created = await tx.mediaAsset.create({ data: { filename: m.filename, mimeType: m.mimeType, size: data.length, data }, select: { id: true } });
        mediaIds.set(m.key, created.id);
      }
      await tx.siteSettings.upsert({ where: { id: SETTINGS_ID }, create: { id: SETTINGS_ID, brand }, update: { brand, homePageId: null } });
      await tx.landingPage.deleteMany(); // khối của trang bị xoá theo (cascade)
      await tx.landingTemplate.deleteMany();
      const ids = await createTemplates(tx, remap(templates, mediaIds));
      await createPages(tx, remap(pages, mediaIds), ids);
    },
    { timeout: 60_000 },
  );
}

/** File v3: thương hiệu, template, tất cả trang, kèm các ảnh đang được dùng */
export async function exportSite(): Promise<SiteFile> {
  const [brand, pages, templates] = await Promise.all([
    getBrand(),
    listPages(),
    prisma.landingTemplate.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, description: true } }),
  ]);
  const pick = ({ type, enabled, anchor, navLabelVi, navLabelEn, content }: SectionRow) => ({ type, enabled, anchor, navLabelVi, navLabelEn, content });
  const templateData: TemplateData[] = await Promise.all(
    templates.map(async (t) => ({ key: t.id, name: t.name, description: t.description, slots: (await getTemplateSlots(t.id)).map((s) => ({ key: s.id, ...pick(s) })) })),
  );
  const pageData: PageData[] = await Promise.all(
    pages.map(async (p) => ({
      slug: p.slug,
      title: p.title,
      status: p.status,
      isHome: p.isHome,
      metaTitleVi: p.metaTitleVi,
      metaTitleEn: p.metaTitleEn,
      metaDescriptionVi: p.metaDescriptionVi,
      metaDescriptionEn: p.metaDescriptionEn,
      brand: p.brand,
      template: p.templateId,
      templateContent: p.templateId ? await validTemplateContent(p.id, p.templateId) : undefined,
      sections: p.templateId ? [] : (await getPageSections(p.id)).map(pick),
    })),
  );

  // Ảnh: chỉ những ảnh có id xuất hiện trong dữ liệu
  const allIds = new Set((await prisma.mediaAsset.findMany({ select: { id: true } })).map((m) => m.id));
  const used = new Set<string>();
  const scan = (v: unknown) => {
    if (typeof v === "string") allIds.has(v) && used.add(v);
    else if (Array.isArray(v)) v.forEach(scan);
    else if (v && typeof v === "object") Object.values(v).forEach(scan);
  };
  scan([brand, templateData, pageData]);
  const media = await prisma.mediaAsset.findMany({ where: { id: { in: [...used] } } });

  return {
    format: SITE_FILE_FORMAT,
    version: 3,
    exportedAt: new Date().toISOString(),
    brand,
    templates: templateData,
    pages: pageData,
    media: media.map((m) => ({ key: m.id, filename: m.filename, mimeType: m.mimeType, data: Buffer.from(m.data).toString("base64") })),
  };
}
