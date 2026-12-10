import { z } from "zod";
import type { SectionData } from "./sections/library";
import type { PageBrand } from "./page-brand";

/** Thông tin một landing page (không gồm khối). Dùng chung cho form admin, server và file nhập. */
export const pageMetaSchema = z.object({
  title: z.string().trim().min(1, "Không được để trống").max(80),
  slug: z
    .string()
    .trim()
    .min(1, "Không được để trống")
    .max(60)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Chữ thường không dấu, số, nối bằng dấu gạch ngang"),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  metaTitleVi: z.string().trim().max(120),
  metaTitleEn: z.string().trim().max(120),
  metaDescriptionVi: z.string().trim().max(300),
  metaDescriptionEn: z.string().trim().max(300),
});

export type PageMeta = z.infer<typeof pageMetaSchema>;
/**
 * Nội dung trang theo template: { [khoá khối]: { vi?, en?, style? } }
 * vi/en không có → dùng nội dung mẫu; style = animation riêng của khối hero (không có → theo template).
 */
export type TemplateContentData = Record<string, { vi?: Record<string, unknown>; en?: Record<string, unknown>; style?: Record<string, string> }>;

/**
 * Một trang trong file xuất/nhập. Trang tự do có `sections`; trang theo template có `template`
 * (khoá template trong file) và `templateContent` (theo khoá khối của template).
 */
export type PageData = PageMeta & {
  isHome: boolean;
  sections: SectionData[];
  template?: string | null;
  templateContent?: TemplateContentData;
  brand?: PageBrand | null;
};

export type TemplateData = { key: string; name: string; description: string; slots: (SectionData & { key: string })[] };

/** Ảnh nhúng trong file (base64) */
export type MediaData = { key: string; filename: string; mimeType: string; data: string };

export const PAGE_STATUS_LABEL = { DRAFT: "Nháp", PUBLISHED: "Đang chạy" } as const;
