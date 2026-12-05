import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/i18n/config";
import { brandSchema, type BrandSettings } from "./brand-schema";
import { isSectionType, sectionSchema, type SectionData } from "./sections/library";
import { DEFAULT_PRESET } from "./presets";
import { SITE_FILE_FORMAT, type SiteFile } from "./file";

const SETTINGS_ID = "default";
export type SectionRow = SectionData & { id: string; sortOrder: number };

/** Thương hiệu đang chạy. Chưa cài đặt hoặc dữ liệu hỏng → dùng bộ mẫu mặc định. */
export const getBrand = cache(async (): Promise<BrandSettings> => {
  const row = await prisma.siteSettings.findUnique({ where: { id: SETTINGS_ID } });
  if (!row) return DEFAULT_PRESET.brand;
  const parsed = brandSchema.safeParse(row.brand);
  if (!parsed.success) {
    console.error("[site] brand settings invalid, using default preset", parsed.error.issues);
    return DEFAULT_PRESET.brand;
  }
  return parsed.data;
});

function toSection(row: {
  id: string;
  type: string;
  sortOrder: number;
  enabled: boolean;
  anchor: string | null;
  navLabelVi: string | null;
  navLabelEn: string | null;
  content: unknown;
}): SectionRow | null {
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
  return { id: row.id, type: row.type, sortOrder: row.sortOrder, enabled: row.enabled, ...parsed.data } as SectionRow;
}

/** Các khối landing page theo thứ tự. Chưa cài đặt → khối của bộ mẫu mặc định. */
export const getSections = cache(async (): Promise<SectionRow[]> => {
  const settings = await prisma.siteSettings.findUnique({ where: { id: SETTINGS_ID }, select: { id: true } });
  if (!settings) return DEFAULT_PRESET.sections.map((s, i) => ({ ...s, id: `preset-${i}`, sortOrder: i }));
  const rows = await prisma.landingSection.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  return rows.map(toSection).filter((s): s is SectionRow => s !== null);
});

export type NavItem = { href: string; label: string };

/** Menu header/footer: các khối đang bật có anchor và nhãn menu */
export async function getNav(locale: Locale): Promise<NavItem[]> {
  return (await getSections()).flatMap((s) => {
    const label = locale === "vi" ? s.navLabelVi : s.navLabelEn;
    return s.enabled && s.anchor && label ? [{ href: `/${locale}#${s.anchor}`, label }] : [];
  });
}

/**
 * Lần đầu admin chỉnh giao diện: chép bộ mẫu vào database để có dữ liệu thật mà sửa.
 * An toàn khi gọi nhiều lần / song song.
 */
export async function ensureSite() {
  await prisma.$transaction(async (tx) => {
    const created = await tx.siteSettings.createMany({
      data: [{ id: SETTINGS_ID, brand: DEFAULT_PRESET.brand }],
      skipDuplicates: true,
    });
    if (created.count === 0) return;
    await tx.landingSection.createMany({ data: DEFAULT_PRESET.sections.map(toRow) });
  });
}

function toRow(s: SectionData, sortOrder: number) {
  return {
    type: s.type,
    sortOrder,
    enabled: s.enabled,
    anchor: s.anchor || null,
    navLabelVi: s.navLabelVi || null,
    navLabelEn: s.navLabelEn || null,
    content: s.content as object,
  };
}

/** Thay toàn bộ thương hiệu + landing page (nhập file, khôi phục bộ mẫu) */
export async function replaceSite(brand: BrandSettings, sections: SectionData[]) {
  await prisma.$transaction(async (tx) => {
    await tx.siteSettings.upsert({ where: { id: SETTINGS_ID }, create: { id: SETTINGS_ID, brand }, update: { brand } });
    await tx.landingSection.deleteMany();
    await tx.landingSection.createMany({ data: sections.map(toRow) });
  });
}

export async function saveBrand(brand: BrandSettings) {
  await prisma.siteSettings.upsert({ where: { id: SETTINGS_ID }, create: { id: SETTINGS_ID, brand }, update: { brand } });
}

export async function exportSite(): Promise<SiteFile> {
  const [brand, sections] = await Promise.all([getBrand(), getSections()]);
  return {
    format: SITE_FILE_FORMAT,
    version: 1,
    exportedAt: new Date().toISOString(),
    brand,
    sections: sections.map(({ type, enabled, anchor, navLabelVi, navLabelEn, content }) => ({ type, enabled, anchor, navLabelVi, navLabelEn, content })),
  };
}
