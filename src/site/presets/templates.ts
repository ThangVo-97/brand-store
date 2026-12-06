import { getDef, type SectionData, type SectionType } from "../sections/library";

/** Template mẫu có sẵn – nội dung lấy từ nội dung mặc định của từng khối, admin sửa lại sau */
function slot(type: SectionType, opts: Partial<Pick<SectionData, "anchor" | "navLabelVi" | "navLabelEn">> & { settings?: Record<string, unknown> } = {}): SectionData {
  const def = getDef(type);
  return {
    type,
    enabled: true,
    anchor: opts.anchor ?? def.defaultAnchor ?? "",
    navLabelVi: opts.navLabelVi ?? "",
    navLabelEn: opts.navLabelEn ?? "",
    content: { settings: { ...def.defaults.settings, ...opts.settings }, vi: def.defaults.vi, en: def.defaults.en },
  };
}

export const TEMPLATE_PRESETS: Record<string, { name: string; description: string; slots: () => SectionData[] }> = {
  techLaunch: {
    name: "Ra mắt sản phẩm công nghệ",
    description: "Hero ảnh lớn, số liệu, tính năng, 2 khối ảnh + chữ, thông số, các phiên bản kèm link mua, hỏi đáp, banner kêu gọi. Hợp cho laptop, điện thoại, phụ kiện.",
    slots: () => [
      slot("heroImage"),
      slot("stats"),
      slot("features", { navLabelVi: "Tính năng", navLabelEn: "Features" }),
      slot("imageText", { anchor: "design", navLabelVi: "Thiết kế", navLabelEn: "Design", settings: { imageSide: "left" } }),
      slot("imageText", { anchor: "", settings: { imageSide: "right", tone: "alt" } }),
      slot("specs", { navLabelVi: "Thông số", navLabelEn: "Specs" }),
      slot("showcase", { navLabelVi: "Phiên bản", navLabelEn: "Models" }),
      slot("faq", { navLabelVi: "Hỏi đáp", navLabelEn: "FAQ" }),
      slot("cta", { settings: { tone: "light" } }),
    ],
  },
};
