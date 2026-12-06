import type { BrandSettings } from "../brand-schema";
import type { PageData } from "../page-schema";
import { maisonBrand, maisonSections } from "./maison";

/** Bộ mẫu có sẵn trong code. Thêm brand mẫu mới: tạo file cạnh maison.ts rồi khai báo ở đây. */
export const PRESETS: Record<string, { label: string; brand: BrandSettings; pages: PageData[] }> = {
  maison: {
    label: "Maison – nước hoa niche",
    brand: maisonBrand,
    pages: [
      {
        slug: "home",
        title: "Trang chủ",
        status: "PUBLISHED",
        isHome: true,
        metaTitleVi: "",
        metaTitleEn: "",
        metaDescriptionVi: "",
        metaDescriptionEn: "",
        sections: maisonSections,
      },
    ],
  },
};

export const DEFAULT_PRESET = PRESETS.maison;
