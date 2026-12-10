import { z } from "zod";
import { brandSchema, type BrandSettings } from "./brand-schema";
import { getDef, isSectionType, sectionSchema, styleOverrideSchema, type SectionData } from "./sections/library";
import { objectSchema } from "./sections/fields";
import { pageMetaSchema, type MediaData, type PageData, type TemplateData } from "./page-schema";
import { pageBrandSchema } from "./page-brand";
import { productSchema, type ProductInput } from "@/lib/product-schema";

/**
 * File xuất/nhập: thương hiệu + template + tất cả landing page + ảnh (base64) + sản phẩm.
 * v1: chỉ có `sections` của trang chủ. v2: nhiều trang, chưa có template/ảnh. Cả hai vẫn nhập được.
 */
export const SITE_FILE_FORMAT = "brand-store-site";
const MEDIA_MIME = ["image/png", "image/jpeg", "image/gif", "image/webp", "image/avif"] as const;

export type SiteFile = {
  format: typeof SITE_FILE_FORMAT;
  version: 3;
  exportedAt: string;
  brand: BrandSettings;
  templates: TemplateData[];
  pages: PageData[];
  media: MediaData[];
  products?: ProductInput[];
};

const rawSections = z.array(z.object({ type: z.string(), enabled: z.boolean().default(true) }).passthrough()).max(50);
const rawPage = z.object({ isHome: z.boolean().default(false), sections: rawSections.default([]) }).passthrough();
const products = z.array(z.unknown()).max(200).optional();
const fileShape = z.discriminatedUnion("version", [
  z.object({ format: z.literal(SITE_FILE_FORMAT), version: z.literal(1), brand: z.unknown(), sections: rawSections, products }),
  z.object({ format: z.literal(SITE_FILE_FORMAT), version: z.literal(2), brand: z.unknown(), pages: z.array(rawPage).min(1).max(50), products }),
  z.object({
    format: z.literal(SITE_FILE_FORMAT),
    version: z.literal(3),
    brand: z.unknown(),
    templates: z.array(z.object({ key: z.string().min(1), name: z.string().trim().min(1).max(80), description: z.string().max(400).default(""), slots: rawSections.and(z.array(z.object({ key: z.string().min(1) }).passthrough())) })).max(50).default([]),
    pages: z.array(rawPage).min(1).max(100),
    media: z.array(z.object({ key: z.string().min(1), filename: z.string().max(200), mimeType: z.enum(MEDIA_MIME), data: z.string() })).max(500).default([]),
    products,
  }),
]);

const issueText = (e: z.ZodError) => e.issues.slice(0, 5).map((i) => `${i.path.join(".") || "(gốc)"}: ${i.message}`).join("; ");

type Parsed = { ok: true; brand: BrandSettings; pages: PageData[]; templates: TemplateData[]; media: MediaData[]; products?: ProductInput[] } | { ok: false; error: string };

function parseSections(raw: { type: string; enabled: boolean }[], where: string): SectionData[] | string {
  const out: SectionData[] = [];
  for (const [i, s] of raw.entries()) {
    if (!isSectionType(s.type)) return `${where}, khối #${i + 1}: loại "${s.type}" không có trong thư viện`;
    const parsed = sectionSchema(s.type).safeParse(s);
    if (!parsed.success) return `${where}, khối #${i + 1} (${s.type}): ${issueText(parsed.error)}`;
    out.push({ type: s.type, enabled: s.enabled, ...parsed.data } as SectionData);
  }
  return out;
}

const emptyMeta = { metaTitleVi: "", metaTitleEn: "", metaDescriptionVi: "", metaDescriptionEn: "" };

/** Kiểm tra file nhập vào. Trả về lỗi dễ đọc thay vì ném exception. */
export function parseSiteFile(raw: unknown): Parsed {
  const shape = fileShape.safeParse(raw);
  if (!shape.success) return { ok: false, error: `File không đúng định dạng ${SITE_FILE_FORMAT} (${issueText(shape.error)})` };
  const file = shape.data;

  const brand = brandSchema.safeParse(file.brand);
  if (!brand.success) return { ok: false, error: `Phần thương hiệu không hợp lệ: ${issueText(brand.error)}` };

  // Template (v3)
  const templates: TemplateData[] = [];
  const slotTypes = new Map<string, SectionData["type"]>();
  if (file.version === 3) {
    for (const t of file.templates) {
      const slots = parseSections(t.slots, `Template ${t.name}`);
      if (typeof slots === "string") return { ok: false, error: slots };
      const keys = (t.slots as { key: string }[]).map((s) => s.key);
      slots.forEach((s, i) => slotTypes.set(keys[i], s.type));
      templates.push({ key: t.key, name: t.name, description: t.description, slots: slots.map((s, i) => ({ ...s, key: keys[i] })) });
    }
  }
  const templateKeys = new Set(templates.map((t) => t.key));

  const pages: PageData[] = [];
  if (file.version === 1) {
    const sections = parseSections(file.sections, "Trang chủ");
    if (typeof sections === "string") return { ok: false, error: sections };
    pages.push({ slug: "home", title: "Trang chủ", status: "PUBLISHED", isHome: true, ...emptyMeta, sections });
  } else {
    for (const [i, p] of file.pages.entries()) {
      const where = `Trang ${(p as { title?: string }).title ?? `#${i + 1}`}`;
      const meta = pageMetaSchema.safeParse(p);
      if (!meta.success) return { ok: false, error: `${where}: ${issueText(meta.error)}` };
      const sections = parseSections(p.sections, where);
      if (typeof sections === "string") return { ok: false, error: sections };
      const page: PageData = { ...meta.data, isHome: p.isHome, sections };

      const extra = p as { template?: unknown; templateContent?: unknown; brand?: unknown };
      if (extra.brand) {
        const b = pageBrandSchema.safeParse(extra.brand);
        if (!b.success) return { ok: false, error: `${where}, thương hiệu: ${issueText(b.error)}` };
        page.brand = b.data;
      }
      if (typeof extra.template === "string" && extra.template) {
        if (!templateKeys.has(extra.template)) return { ok: false, error: `${where}: template "${extra.template}" không có trong file` };
        page.template = extra.template;
        const content: PageData["templateContent"] = {};
        const raw = (extra.templateContent && typeof extra.templateContent === "object" ? extra.templateContent : {}) as Record<string, { vi?: unknown; en?: unknown; style?: unknown }>;
        for (const [slotKey, v] of Object.entries(raw)) {
          const type = slotTypes.get(slotKey);
          if (!type) continue; // khối đã bị xoá khỏi template → bỏ qua
          const entry: NonNullable<PageData["templateContent"]>[string] = {};
          if (v?.vi !== undefined || v?.en !== undefined) {
            const schema = objectSchema(getDef(type).fields);
            const vi = schema.safeParse(v?.vi);
            const en = schema.safeParse(v?.en);
            if (!vi.success || !en.success) return { ok: false, error: `${where}, nội dung khối ${type}: ${issueText((vi.success ? en : vi).error!)}` };
            Object.assign(entry, { vi: vi.data as Record<string, unknown>, en: en.data as Record<string, unknown> });
          }
          if (v?.style !== undefined) {
            const st = styleOverrideSchema(type).safeParse(v.style);
            if (!st.success) return { ok: false, error: `${where}, animation khối ${type}: ${issueText(st.error)}` };
            entry.style = Object.fromEntries(Object.entries(st.data).filter(([, x]) => typeof x === "string")) as Record<string, string>;
          }
          content[slotKey] = entry;
        }
        page.templateContent = content;
      }
      pages.push(page);
    }
    const homes = pages.filter((p) => p.isHome);
    if (homes.length !== 1) return { ok: false, error: `Cần đúng 1 trang chủ (isHome), file có ${homes.length}` };
    if (homes[0].status !== "PUBLISHED") return { ok: false, error: "Trang chủ phải ở trạng thái đang chạy (PUBLISHED)" };
    const slugs = pages.map((p) => p.slug);
    const dup = slugs.find((s, i) => slugs.indexOf(s) !== i);
    if (dup) return { ok: false, error: `Hai trang trùng slug "${dup}"` };
  }

  const media: MediaData[] = file.version === 3 ? file.media : [];

  let productList: ProductInput[] | undefined;
  if (file.products) {
    productList = [];
    for (const [i, p] of file.products.entries()) {
      const parsed = productSchema.safeParse(p);
      const name = (p as { name?: string })?.name ?? `#${i + 1}`;
      if (!parsed.success) return { ok: false, error: `Sản phẩm ${name}: ${issueText(parsed.error)}` };
      productList.push({ ...parsed.data, variants: parsed.data.variants.map(({ sizeMl, price, stock }) => ({ sizeMl, price, stock })) });
    }
    const slugs = productList.map((p) => p.slug);
    const dup = slugs.find((s, i) => slugs.indexOf(s) !== i);
    if (dup) return { ok: false, error: `Hai sản phẩm trùng slug "${dup}"` };
  }
  return { ok: true, brand: brand.data, pages, templates, media, products: productList };
}
