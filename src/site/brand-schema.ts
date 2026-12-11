import { z } from "zod";

/**
 * Font Google có hỗ trợ tiếng Việt. Muốn thêm font: thêm một dòng ở đây
 * (spec lấy từ link "Get embed code" trên fonts.google.com).
 */
export const FONT_PRESETS = {
  "Cormorant Garamond": { fallback: "serif", spec: "ital,wght@0,400;0,500;0,600;1,400" },
  "Playfair Display": { fallback: "serif", spec: "ital,wght@0,400;0,500;0,600;1,400" },
  "EB Garamond": { fallback: "serif", spec: "ital,wght@0,400;0,500;0,600;1,400" },
  Lora: { fallback: "serif", spec: "ital,wght@0,400;0,500;0,600;1,400" },
  "Noto Serif": { fallback: "serif", spec: "ital,wght@0,400;0,500;0,600;1,400" },
  "Bodoni Moda": { fallback: "serif", spec: "ital,wght@0,400;0,500;0,600;1,400" },
  "Bricolage Grotesque": { fallback: "sans-serif", spec: "opsz,wght@12..96,400;12..96,600;12..96,800" },
  Anton: { fallback: "sans-serif", spec: "wght@400" },
  "Be Vietnam Pro": { fallback: "sans-serif", spec: "wght@300;400;500;600;700" },
  Inter: { fallback: "sans-serif", spec: "wght@300;400;500" },
  Montserrat: { fallback: "sans-serif", spec: "wght@300;400;500" },
  Manrope: { fallback: "sans-serif", spec: "wght@300;400;500" },
  "Josefin Sans": { fallback: "sans-serif", spec: "wght@300;400;500" },
  "Nunito Sans": { fallback: "sans-serif", spec: "wght@300;400;500" },
} as const;
export type FontName = keyof typeof FONT_PRESETS;
const fontNames = Object.keys(FONT_PRESETS) as [FontName, ...FontName[]];

/** Các màu giao diện, khớp với biến --color-* trong src/brand/theme.css */
export const COLOR_TOKENS = [
  { key: "ink", css: "--color-ink", label: "Nền chính" },
  { key: "ink2", css: "--color-ink-2", label: "Nền phụ" },
  { key: "ink3", css: "--color-ink-3", label: "Nền thẻ" },
  { key: "ink4", css: "--color-ink-4", label: "Nền nổi" },
  { key: "ivory", css: "--color-ivory", label: "Chữ chính" },
  { key: "sand", css: "--color-sand", label: "Chữ phụ" },
  { key: "smoke", css: "--color-smoke", label: "Chữ mờ" },
  { key: "ash", css: "--color-ash", label: "Chữ rất mờ" },
  { key: "umber", css: "--color-umber", label: "Chữ trên nền sáng" },
  { key: "accent", css: "--color-accent", label: "Màu nhấn (nút)" },
  { key: "accentLight", css: "--color-accent-light", label: "Nhấn sáng (giá, link)" },
  { key: "accentDark", css: "--color-accent-dark", label: "Nhấn đậm (trên nền sáng)" },
] as const;
export type ColorKey = (typeof COLOR_TOKENS)[number]["key"];

const hex = z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, "Màu dạng #RRGGBB");
const text = (max: number) => z.string().trim().max(max);
const required = (max: number) => z.string().trim().min(1, "Không được để trống").max(max);

const localizedSchema = z.object({
  metaTitle: required(120),
  metaDescription: required(300),
  /** Tên bộ sưu tập in trên trang chi tiết sản phẩm */
  collectionName: text(80),
  /** Câu mời đăng ký nhận tin ở chân trang */
  newsletterText: text(300),
  copyright: text(200),
});

export const brandSchema = z.object({
  name: required(60),
  wordmark: required(30),
  /** Tiền tố mã đơn hàng: MS261118-7K3P */
  orderPrefix: z.string().trim().regex(/^[A-Z]{2,3}$/, "2–3 chữ in hoa, không dấu"),
  /** Dòng sản phẩm in trên nhãn chai 3D */
  productLine: text(60),
  fonts: z.object({ display: z.enum(fontNames), sans: z.enum(fontNames) }),
  colors: z.object(Object.fromEntries(COLOR_TOKENS.map((c) => [c.key, hex])) as Record<ColorKey, typeof hex>),
  contact: z.object({ phone: text(30), email: text(120), zalo: text(200), address: text(200) }),
  vi: localizedSchema,
  en: localizedSchema,
});

export type BrandSettings = z.infer<typeof brandSchema>;

export function fontsHref(fonts: BrandSettings["fonts"]) {
  const families = [...new Set([fonts.display, fonts.sans])]
    .map((f) => `family=${f.replace(/ /g, "+")}:${FONT_PRESETS[f].spec}`)
    .join("&");
  return `https://fonts.googleapis.com/css2?${families}&display=swap`;
}

/**
 * CSS ghi đè biến màu/font của Tailwind. Giá trị đã qua Zod (hex + tên font trong danh sách)
 * nên an toàn để chèn vào thẻ <style>.
 */
export function themeCss(brand: BrandSettings) {
  const vars = COLOR_TOKENS.map((c) => `${c.css}:${brand.colors[c.key]}`);
  vars.push(`--font-display:"${brand.fonts.display}",${FONT_PRESETS[brand.fonts.display].fallback}`);
  vars.push(`--font-sans:"${brand.fonts.sans}",system-ui,${FONT_PRESETS[brand.fonts.sans].fallback}`);
  return `:root{${vars.join(";")}}`;
}
