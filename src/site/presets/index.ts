import type { Catalog } from "@/generated/prisma/enums";
import type { BrandSettings } from "../brand-schema";
import type { PageData } from "../page-schema";
import { maisonBrand, maisonSections } from "./maison";
import { snackBrand, snackBundle, snackProducts, snackSections } from "./snack";

/** Sản phẩm mẫu đi kèm bộ mẫu (tạo khi mở cửa hàng mới từ bộ mẫu) */
export type PresetProduct = {
  slug: string;
  name: string;
  shape: "RECT" | "CYLINDER" | "FACETED" | "ROUND";
  mood: "WARM" | "FRESH" | "MYSTERY" | "CLEAN";
  tint: string;
  notesVi: string;
  notesEn: string;
  taglineVi: string;
  taglineEn: string;
  descriptionVi: string;
  descriptionEn: string;
  pyramid: Record<"top" | "heart" | "base", { vi: string; en: string }>;
  variants: { size: number; price: number; stock: number }[];
};

export type Preset = {
  label: string;
  catalog: Catalog;
  brand: BrandSettings;
  pages: PageData[];
  products?: PresetProduct[];
  /** Combo mặc định của cửa hàng */
  bundle?: { qty: number; discount: number };
};

const home = (sections: PageData["sections"]): PageData => ({
  slug: "home",
  title: "Trang chủ",
  status: "PUBLISHED",
  isHome: true,
  metaTitleVi: "",
  metaTitleEn: "",
  metaDescriptionVi: "",
  metaDescriptionEn: "",
  sections,
});

/** Bộ mẫu có sẵn trong code. Thêm brand mẫu mới: tạo file cạnh maison.ts rồi khai báo ở đây. */
export const PRESETS: Record<string, Preset> = {
  maison: { label: "Maison – nước hoa niche", catalog: "PERFUME", brand: maisonBrand, pages: [home(maisonSections)] },
  crunch: { label: "Giòn – snack khoai tây", catalog: "SNACK", brand: snackBrand, pages: [home(snackSections)], products: snackProducts, bundle: snackBundle },
};

export const DEFAULT_PRESET = PRESETS.maison;

/** Bộ mẫu dùng khi cửa hàng chưa cài đặt */
export function presetForCatalog(catalog: Catalog): Preset {
  return catalog === "SNACK" ? PRESETS.crunch : PRESETS.maison;
}
