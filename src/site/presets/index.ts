import type { BrandSettings } from "../brand-schema";
import type { SectionData } from "../sections/library";
import { maisonBrand, maisonSections } from "./maison";

/** Bộ mẫu có sẵn trong code. Thêm brand mẫu mới: tạo file cạnh maison.ts rồi khai báo ở đây. */
export const PRESETS: Record<string, { label: string; brand: BrandSettings; sections: SectionData[] }> = {
  maison: { label: "Maison – nước hoa niche", brand: maisonBrand, sections: maisonSections },
};

export const DEFAULT_PRESET = PRESETS.maison;
