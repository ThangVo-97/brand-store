import { z } from "zod";
import { brandSchema, type BrandSettings } from "./brand-schema";
import { productSchema, type ProductInput } from "@/lib/product-schema";
import { isSectionType, sectionSchema, type SectionData } from "./sections/library";

/** File xuất/nhập thương hiệu: toàn bộ cài đặt brand + các khối landing page */
export const SITE_FILE_FORMAT = "brand-store-site";

export type SiteFile = {
  format: typeof SITE_FILE_FORMAT;
  version: 1;
  exportedAt: string;
  brand: BrandSettings;
  sections: SectionData[];
  /** Không bắt buộc: file cũ / file chỉ có giao diện thì không có */
  products?: ProductInput[];
};

const fileShape = z.object({
  format: z.literal(SITE_FILE_FORMAT),
  version: z.literal(1),
  brand: z.unknown(),
  sections: z.array(z.object({ type: z.string(), enabled: z.boolean().default(true) }).passthrough()).max(50),
  products: z.array(z.unknown()).max(200).optional(),
});

const issueText = (e: z.ZodError) => e.issues.slice(0, 5).map((i) => `${i.path.join(".") || "(gốc)"}: ${i.message}`).join("; ");

/** Kiểm tra file nhập vào. Trả về lỗi dễ đọc thay vì ném exception. */
export function parseSiteFile(
  raw: unknown,
): { ok: true; brand: BrandSettings; sections: SectionData[]; products?: ProductInput[] } | { ok: false; error: string } {
  const shape = fileShape.safeParse(raw);
  if (!shape.success) return { ok: false, error: `File không đúng định dạng ${SITE_FILE_FORMAT} v1 (${issueText(shape.error)})` };

  const brand = brandSchema.safeParse(shape.data.brand);
  if (!brand.success) return { ok: false, error: `Phần thương hiệu không hợp lệ: ${issueText(brand.error)}` };

  const sections: SectionData[] = [];
  for (const [i, s] of shape.data.sections.entries()) {
    if (!isSectionType(s.type)) return { ok: false, error: `Khối #${i + 1}: loại "${s.type}" không có trong thư viện` };
    const parsed = sectionSchema(s.type).safeParse(s);
    if (!parsed.success) return { ok: false, error: `Khối #${i + 1} (${s.type}): ${issueText(parsed.error)}` };
    sections.push({ type: s.type, enabled: s.enabled, ...parsed.data } as SectionData);
  }
  let products: ProductInput[] | undefined;
  if (shape.data.products) {
    products = [];
    for (const [i, p] of shape.data.products.entries()) {
      const parsed = productSchema.safeParse(p);
      const name = (p as { name?: string })?.name ?? `#${i + 1}`;
      if (!parsed.success) return { ok: false, error: `Sản phẩm ${name}: ${issueText(parsed.error)}` };
      products.push({ ...parsed.data, variants: parsed.data.variants.map(({ sizeMl, price, stock }) => ({ sizeMl, price, stock })) });
    }
    const slugs = products.map((p) => p.slug);
    const dup = slugs.find((s, i) => slugs.indexOf(s) !== i);
    if (dup) return { ok: false, error: `Hai sản phẩm trùng slug "${dup}"` };
  }
  return { ok: true, brand: brand.data, sections, products };
}
