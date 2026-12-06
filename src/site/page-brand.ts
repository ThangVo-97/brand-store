import { z } from "zod";
import { brandSchema, type BrandSettings } from "./brand-schema";

/**
 * Thương hiệu riêng của một landing page (hãng máy tính, hãng điện thoại…).
 * Trang có thương hiệu riêng dùng header/footer kiểu landing: logo, menu theo khối của trang, nút kêu gọi.
 */
const text = (max: number) => z.string().trim().max(max);
const HREF = /^(#[A-Za-z0-9_-]+|\/[^\s]*|https?:\/\/[^\s]+)$/;

export const pageBrandSchema = z.object({
  name: z.string().trim().min(1, "Không được để trống").max(60),
  wordmark: z.string().trim().min(1, "Không được để trống").max(30),
  /** id ảnh logo ("" → hiện chữ logo) */
  logo: z.string().trim().refine((v) => v === "" || /^[a-z0-9]{20,40}$/.test(v), "Ảnh không hợp lệ"),
  colors: brandSchema.shape.colors,
  fonts: brandSchema.shape.fonts,
  contact: brandSchema.shape.contact,
  /** Nút trên header, ví dụ "Mua ngay" → link cửa hàng của hãng */
  cta: z.object({
    labelVi: text(30),
    labelEn: text(30),
    href: text(300).refine((v) => v === "" || HREF.test(v), "Link phải bắt đầu bằng #, / hoặc https://"),
  }),
  copyrightVi: text(200),
  copyrightEn: text(200),
});

export type PageBrand = z.infer<typeof pageBrandSchema>;

/** Bắt đầu thương hiệu riêng từ thương hiệu chung */
export function pageBrandFrom(site: BrandSettings): PageBrand {
  return {
    name: site.name,
    wordmark: site.wordmark,
    logo: "",
    colors: site.colors,
    fonts: site.fonts,
    contact: site.contact,
    cta: { labelVi: "", labelEn: "", href: "" },
    copyrightVi: site.vi.copyright,
    copyrightEn: site.en.copyright,
  };
}

/** Thương hiệu dùng để hiển thị trang: thương hiệu chung, đè bằng phần riêng của trang */
export function effectiveBrand(site: BrandSettings, page: PageBrand): BrandSettings {
  return {
    ...site,
    name: page.name,
    wordmark: page.wordmark,
    colors: page.colors,
    fonts: page.fonts,
    contact: page.contact,
    vi: { ...site.vi, copyright: page.copyrightVi, metaTitle: page.name, metaDescription: site.vi.metaDescription },
    en: { ...site.en, copyright: page.copyrightEn, metaTitle: page.name, metaDescription: site.en.metaDescription },
  };
}
