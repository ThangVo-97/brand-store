import { z } from "zod";

/** Dùng chung cho form admin (client), server action và file nhập/xuất thương hiệu */
export const SHAPES = [
  { value: "RECT", label: "Vuông" },
  { value: "CYLINDER", label: "Trụ cao" },
  { value: "FACETED", label: "Cắt mặt" },
  { value: "ROUND", label: "Bầu tròn" },
] as const;
export const MOODS = [
  { value: "WARM", label: "Ấm áp" },
  { value: "FRESH", label: "Tươi mát" },
  { value: "MYSTERY", label: "Bí ẩn" },
  { value: "CLEAN", label: "Thanh lịch" },
] as const;
type Values<T extends readonly { value: string }[]> = T[number]["value"];
const shapeValues = SHAPES.map((s) => s.value) as [Values<typeof SHAPES>, ...Values<typeof SHAPES>[]];
const moodValues = MOODS.map((m) => m.value) as [Values<typeof MOODS>, ...Values<typeof MOODS>[]];

const text = (max: number) => z.string().trim().max(max, `Tối đa ${max} ký tự`);
const localized = (max: number) => z.object({ vi: text(max), en: text(max) });
const int = (min: number, max: number, label: string) =>
  z.coerce.number({ message: `${label} phải là số` }).int(`${label} phải là số nguyên`).min(min, `${label} tối thiểu ${min}`).max(max, `${label} tối đa ${max.toLocaleString("vi-VN")}`);

export const variantSchema = z.object({
  /** Có id → sửa dung tích sẵn có; không có → tạo mới */
  id: z.string().optional(),
  sizeMl: int(1, 10_000, "Dung tích"),
  price: int(0, 1_000_000_000, "Giá"),
  stock: int(0, 1_000_000, "Tồn kho"),
  /** Tồn kho lúc mở form: nếu trong lúc sửa có đơn mới trừ kho thì báo thay vì ghi đè */
  stockLoaded: z.coerce.number().int().optional(),
});

export const productSchema = z.object({
  name: z.string().trim().min(1, "Không được để trống").max(60),
  slug: z
    .string()
    .trim()
    .min(1, "Không được để trống")
    .max(60)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Chữ thường không dấu, số, nối bằng dấu gạch ngang"),
  shape: z.enum(shapeValues),
  mood: z.enum(moodValues),
  tint: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, "Màu dạng #RRGGBB"),
  /** Ảnh sản phẩm (snack: ảnh gói). Rỗng → vẽ theo màu */
  imageId: z
    .string()
    .trim()
    .refine((v) => v === "" || /^[a-z0-9]{20,40}$/.test(v), "Ảnh không hợp lệ")
    .default(""),
  active: z.boolean(),
  notes: localized(200),
  tagline: localized(200),
  description: localized(2000),
  pyramid: z.object({ top: localized(120), heart: localized(120), base: localized(120) }),
  variants: z
    .array(variantSchema)
    .min(1, "Cần ít nhất 1 dung tích")
    .max(6, "Tối đa 6 dung tích")
    .refine((vs) => new Set(vs.map((v) => v.sizeMl)).size === vs.length, "Hai dòng trùng dung tích"),
});

export type ProductInput = z.infer<typeof productSchema>;

/** Tên → slug: "Saigon Rain Nº 2" → "saigon-rain-no-2" */
export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .replace(/º/g, "o")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}
