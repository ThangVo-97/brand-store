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
import { presetForCatalog, type Preset } from "./presets";
import { SITE_FILE_FORMAT, type SiteFile } from "./file";
import { getStoreById } from "./store";
import { storeBase } from "./store-path";
import { importSampleImage } from "@/lib/sample-images";

type Tx = Prisma.TransactionClient;

export type SectionRow = SectionData & { id: string; pageId: string; sortOrder: number };
export type PageRow = PageMeta & {
  id: string;
  storeId: string;
  /** Slug của cửa hàng chứa trang (null = cửa hàng chính), để dựng link */
  storeSlug: string | null;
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

const getBrandRow = cache((storeId: string) => prisma.store.findUnique({ where: { id: storeId }, select: { brand: true, catalog: true } }));

/** Thương hiệu của cửa hàng. Chưa cài đặt hoặc dữ liệu hỏng → dùng bộ mẫu theo loại hàng. */
export const getBrand = cache(async (storeId: string): Promise<BrandSettings> => {
  const row = await getBrandRow(storeId);
  const fallback = presetForCatalog(row?.catalog ?? "PERFUME").brand;
  if (!row?.brand) return fallback;
  const parsed = brandSchema.safeParse(row.brand);
  if (!parsed.success) {
    console.error(`[site] brand of store ${storeId} invalid, using preset`, parsed.error.issues);
    return fallback;
  }
  return parsed.data;
});

export async function saveBrand(storeId: string, brand: BrandSettings) {
  // giữ nội dung trang chi tiết sản phẩm (store.brand.detail – sửa ở trang admin riêng)
  const row = await prisma.store.findUnique({ where: { id: storeId }, select: { brand: true } });
  const detail = (row?.brand as { detail?: unknown } | null)?.detail;
  await prisma.store.update({ where: { id: storeId }, data: { brand: detail === undefined ? brand : { ...brand, detail: detail as object } } });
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

/** Khối của trang chủ. Cửa hàng chưa cài đặt → khối của bộ mẫu. */
export const getHomeSections = cache(async (storeId: string): Promise<SectionRow[]> => {
  const store = await getStoreById(storeId);
  if (!store?.seeded) {
    const home = presetForCatalog(store?.catalog ?? "PERFUME").pages.find((p) => p.isHome)!;
    return home.sections.map((s, i) => ({ ...s, id: `preset-${i}`, pageId: "preset", sortOrder: i }));
  }
  return store.homePageId ? resolvePageSections(store.homePageId) : [];
});

export type NavItem = { href: string; label: string };

/** Menu header/footer: các khối đang bật của TRANG CHỦ có anchor và nhãn menu */
export async function getNav(storeId: string, locale: Locale): Promise<NavItem[]> {
  const [store, sections] = await Promise.all([getStoreById(storeId), getHomeSections(storeId)]);
  const base = storeBase(store?.slug, locale);
  return sections.flatMap((s) => {
    const label = locale === "vi" ? s.navLabelVi : s.navLabelEn;
    return s.enabled && s.anchor && label ? [{ href: `${base}#${s.anchor}`, label }] : [];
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
    include: { pages: { select: { id: true, title: true, slug: true, status: true, store: { select: { name: true } } }, orderBy: { updatedAt: "desc" } } },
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
  storeId: true,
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
  store: { select: { slug: true } },
  homeOf: { select: { id: true } },
  template: { select: { name: true, _count: { select: { slots: true } } } },
  _count: { select: { sections: true } },
} as const;

type PageDbRow = Prisma.LandingPageGetPayload<{ select: typeof pageMetaSelect }>;
const toPageRow = (p: PageDbRow): PageRow => {
  const { _count, template, brand, store, homeOf, ...rest } = p;
  const parsedBrand = brand ? pageBrandSchema.safeParse(brand) : null;
  if (parsedBrand && !parsedBrand.success) console.warn(`[site] page ${p.id} brand invalid, ignored`, parsedBrand.error.issues);
  return {
    ...rest,
    storeSlug: store.slug,
    isHome: Boolean(homeOf),
    sectionCount: template ? template._count.slots : _count.sections,
    templateName: template?.name ?? null,
    brand: parsedBrand?.success ? parsedBrand.data : null,
  };
};

/** Trang của một cửa hàng (không truyền → mọi cửa hàng): trang chủ trước, rồi trang sửa gần nhất */
export async function listPages(storeId?: string): Promise<PageRow[]> {
  const pages = await prisma.landingPage.findMany({ where: storeId ? { storeId } : {}, select: pageMetaSelect, orderBy: { updatedAt: "desc" } });
  return pages.map(toPageRow).sort((a, b) => Number(b.isHome) - Number(a.isHome));
}

export async function getPage(id: string): Promise<PageRow | null> {
  const page = await prisma.landingPage.findUnique({ where: { id }, select: pageMetaSelect });
  return page ? toPageRow(page) : null;
}

export const getPageBySlug = cache(async (storeId: string, slug: string): Promise<PageRow | null> => {
  const page = await prisma.landingPage.findUnique({ where: { storeId_slug: { storeId, slug } }, select: pageMetaSelect });
  return page ? toPageRow(page) : null;
});

/** Thông tin trang chủ (SEO riêng). Chưa cài đặt → null */
export const getHomePage = cache(async (storeId: string): Promise<PageRow | null> => {
  const store = await getStoreById(storeId);
  return store?.homePageId ? getPage(store.homePageId) : null;
});

/** Link công khai của một trang */
export function pageUrl(p: Pick<PageRow, "isHome" | "slug" | "storeSlug">, locale: Locale = "vi") {
  const base = storeBase(p.storeSlug, locale);
  return p.isHome ? base : `${base}/p/${p.slug}`;
}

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

/** Tạo các trang của một cửa hàng và đặt trang chủ. Dùng cho cài đặt lần đầu, nhập file, áp dụng bộ mẫu. */
async function createPages(tx: Tx, storeId: string, pages: PageData[], ids?: Awaited<ReturnType<typeof createTemplates>>) {
  let homeId: string | null = null;
  for (const { sections, isHome, template, templateContent, brand, ...meta } of pages) {
    const templateId = template ? ids?.templateIds.get(template) ?? null : null;
    const content = templateId && templateContent ? Object.fromEntries(Object.entries(templateContent).flatMap(([k, v]) => (ids?.slotIds.has(k) ? [[ids.slotIds.get(k)!, v]] : []))) : {};
    const page = await tx.landingPage.create({ data: { ...meta, storeId, templateId, templateContent: content as object, ...(brand && { brand }) } });
    if (!templateId) await tx.landingSection.createMany({ data: sections.map((s, i) => sectionRow(s, i, page.id)) });
    if (isHome) homeId = page.id;
  }
  await tx.store.update({ where: { id: storeId }, data: { homePageId: homeId } });
}

/** Đổi id ảnh cũ → id mới ở mọi chuỗi trong dữ liệu (logo, ảnh trong khối) */
function remap<T>(value: T, map: Map<string, string>): T {
  if (typeof value === "string") return (map.get(value) ?? value) as T;
  if (Array.isArray(value)) return value.map((v) => remap(v, map)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, remap(v, map)])) as T;
  return value;
}

/**
 * Lần đầu admin chỉnh giao diện của một cửa hàng: chép bộ mẫu vào database để có dữ liệu thật mà sửa.
 * An toàn khi gọi nhiều lần / song song.
 */
export async function ensureSite(storeId: string) {
  await prisma.$transaction(async (tx) => {
    const claimed = await tx.store.updateMany({ where: { id: storeId, seeded: false }, data: { seeded: true } });
    if (claimed.count === 0) return;
    const store = await tx.store.findUniqueOrThrow({ where: { id: storeId }, select: { brand: true, catalog: true } });
    const preset = presetForCatalog(store.catalog);
    if (!store.brand) await tx.store.update({ where: { id: storeId }, data: { brand: preset.brand } });
    await createPages(tx, storeId, preset.pages);
  });
}

/** Xoá template không còn trang nào (của mọi cửa hàng) dùng */
async function deleteUnusedTemplates(tx: Tx) {
  await tx.landingTemplate.deleteMany({ where: { pages: { none: {} } } });
}

/**
 * Thay thương hiệu + tất cả landing page của MỘT cửa hàng (nhập file, áp dụng bộ mẫu).
 * Template trong file được thêm mới; template cũ không còn trang nào dùng thì bị xoá
 * (template cửa hàng khác đang dùng được giữ lại).
 * Ảnh trong file được thêm mới (ảnh cũ giữ nguyên), id ảnh trong dữ liệu được đổi theo.
 */
export async function replaceSite(storeId: string, brand: BrandSettings, pages: PageData[], templates: TemplateData[] = [], media: MediaData[] = []) {
  await prisma.$transaction(
    async (tx) => {
      const mediaIds = new Map<string, string>();
      for (const m of media) {
        const data = Buffer.from(m.data, "base64");
        const created = await tx.mediaAsset.create({ data: { filename: m.filename, mimeType: m.mimeType, size: data.length, data }, select: { id: true } });
        mediaIds.set(m.key, created.id);
      }
      await tx.store.update({ where: { id: storeId }, data: { brand, homePageId: null, seeded: true } });
      await tx.landingPage.deleteMany({ where: { storeId } }); // khối của trang bị xoá theo (cascade)
      await deleteUnusedTemplates(tx);
      const ids = await createTemplates(tx, remap(templates, mediaIds));
      await createPages(tx, storeId, remap(pages, mediaIds), ids);
    },
    { timeout: 60_000 },
  );
}

/** Tạo cửa hàng mới từ bộ mẫu (thương hiệu + trang + sản phẩm mẫu nếu có) */
export async function createStoreFromPreset(data: { slug: string; name: string }, preset: Preset) {
  return prisma.$transaction(
    async (tx) => {
      const store = await tx.store.create({ data: { ...data, catalog: preset.catalog, brand: preset.brand, seeded: true, bundleQty: preset.bundle?.qty ?? 3, bundleDiscount: preset.bundle?.discount ?? 0 } });
      await createPages(tx, store.id, preset.pages);
      for (const [i, p] of (preset.products ?? []).entries()) {
        const { variants, ...rest } = p;
        const imageId = await importSampleImage(tx, p.slug);
        const product = await tx.product.create({ data: { ...rest, storeId: store.id, sortOrder: i, imageId } });
        for (const v of variants) {
          await tx.variant.create({ data: { productId: product.id, sizeMl: v.size, price: v.price, stock: v.stock, sku: `${store.slug ?? "main"}-${p.slug}-${v.size}`.toUpperCase() } });
        }
      }
      return store.id;
    },
    { timeout: 60_000 },
  );
}

/** File v3 của một cửa hàng: thương hiệu, các template trang dùng, tất cả trang, kèm các ảnh đang được dùng */
export async function exportSite(storeId: string): Promise<SiteFile> {
  const [brand, pages] = await Promise.all([getBrand(storeId), listPages(storeId)]);
  const usedTemplates = [...new Set(pages.flatMap((p) => (p.templateId ? [p.templateId] : [])))];
  const templates = await prisma.landingTemplate.findMany({ where: { OR: [{ id: { in: usedTemplates } }, { pages: { none: {} } }] }, orderBy: { createdAt: "asc" }, select: { id: true, name: true, description: true } });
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
