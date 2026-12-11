import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Prisma, PrismaClient } from "@/generated/prisma/client";

/**
 * ẢNH MẪU CHO SẢN PHẨM MẪU (tạm, thay bằng ảnh thật của bạn trong admin → Sản phẩm)
 * File ở public/assets/products/<slug>.jpg, nạp vào MediaAsset để dùng như ảnh tải lên.
 * Nguồn (đều cho phép dùng thương mại, không cần xin phép):
 * - Chai nước hoa: WordPress Photo Directory (CC0), Wikimedia Commons (phạm vi công cộng)
 * - Khoai tây chiên: WordPress Photo Directory (CC0), Wikimedia Commons (CC0 / phạm vi công cộng)
 * Chi tiết từng ảnh: README → "Ảnh mẫu".
 */
export const SAMPLE_IMAGE_SLUGS = [
  "ember-no-1", "saigon-rain", "velvet-smoke", "white-lotus",
  "ot-cay", "muoi-bien", "kem-chua-hanh", "pho-mai", "bbq-khoi", "muoi-tieu-chanh", "rong-bien", "tom-cay", "du-vi",
] as const;

type Db = Prisma.TransactionClient | PrismaClient;

/** Tạo MediaAsset từ ảnh mẫu theo slug sản phẩm. Không có ảnh mẫu cho slug này → null. */
export async function importSampleImage(db: Db, slug: string): Promise<string | null> {
  if (!(SAMPLE_IMAGE_SLUGS as readonly string[]).includes(slug)) return null;
  try {
    const data = await readFile(path.join(process.cwd(), "public", "assets", "products", `${slug}.jpg`));
    const asset = await db.mediaAsset.create({ data: { filename: `${slug}.jpg`, mimeType: "image/jpeg", size: data.length, data }, select: { id: true } });
    return asset.id;
  } catch {
    return null;
  }
}

/** Gắn ảnh mẫu cho mọi sản phẩm chưa có ảnh mà có ảnh mẫu cùng slug. Trả về số sản phẩm đã gắn. */
export async function attachSampleImages(db: PrismaClient) {
  const rows = await db.product.findMany({ where: { imageId: null, slug: { in: [...SAMPLE_IMAGE_SLUGS] } }, select: { id: true, slug: true } });
  let n = 0;
  for (const r of rows) {
    const id = await importSampleImage(db, r.slug);
    if (id) {
      await db.product.update({ where: { id: r.id }, data: { imageId: id } });
      n++;
    }
  }
  return n;
}
