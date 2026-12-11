import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/i18n/config";
import { objectSchema } from "./sections/fields";
import { DETAIL_DEFAULTS, detailStepsField, type DetailStep } from "./detail-fields";
import { getStoreById } from "./store";

/** Nội dung một ngôn ngữ: { steps: [...] } (cùng schema với form admin) */
const localeSchema = objectSchema([detailStepsField]);
export const detailSchema = z.object({ vi: localeSchema, en: localeSchema });
export type DetailContent = { vi: { steps: DetailStep[] }; en: { steps: DetailStep[] } };

/** Nội dung đã lưu của cửa hàng (store.brand.detail), chưa lưu / không hợp lệ → mặc định theo loại cửa hàng */
export async function getDetailContent(storeId: string): Promise<DetailContent> {
  const [store, row] = await Promise.all([getStoreById(storeId), prisma.store.findUnique({ where: { id: storeId }, select: { brand: true } })]);
  const fallback = DETAIL_DEFAULTS[store?.catalog ?? "PERFUME"];
  const raw = (row?.brand as { detail?: unknown } | null)?.detail;
  const parsed = raw ? detailSchema.safeParse(raw) : null;
  if (parsed?.success) return parsed.data as DetailContent;
  return { vi: { steps: fallback.vi }, en: { steps: fallback.en } };
}

export async function getDetailSteps(storeId: string, locale: Locale): Promise<DetailStep[]> {
  return (await getDetailContent(storeId))[locale].steps;
}

/** Ghi vào store.brand.detail, giữ nguyên phần thương hiệu còn lại */
export async function saveDetailContent(storeId: string, content: DetailContent) {
  const row = await prisma.store.findUnique({ where: { id: storeId }, select: { brand: true } });
  const brand = (row?.brand && typeof row.brand === "object" ? row.brand : {}) as Record<string, unknown>;
  await prisma.store.update({ where: { id: storeId }, data: { brand: { ...brand, detail: content } } });
}
