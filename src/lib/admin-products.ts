import "server-only";
import { prisma } from "./prisma";
import type { ProductInput } from "./product-schema";
import type { Prisma } from "@/generated/prisma/client";

type Tx = Prisma.TransactionClient;

/** Lỗi gắn với một ô trên form (field = đường dẫn, ví dụ "slug", "variants.1.stock") */
export class ProductError extends Error {
  constructor(public field: string, message: string) {
    super(message);
  }
}

function productData(p: ProductInput) {
  return {
    name: p.name,
    slug: p.slug,
    shape: p.shape,
    mood: p.mood,
    tint: p.tint,
    imageId: p.imageId || null,
    active: p.active,
    notesVi: p.notes.vi,
    notesEn: p.notes.en,
    taglineVi: p.tagline.vi,
    taglineEn: p.tagline.en,
    descriptionVi: p.description.vi,
    descriptionEn: p.description.en,
    pyramid: p.pyramid,
  };
}

/** Dạng ProductInput của một sản phẩm trong database (cho form sửa và file xuất) */
export function toProductInput(p: Prisma.ProductGetPayload<{ include: { variants: true } }>): ProductInput {
  const pyr = p.pyramid as ProductInput["pyramid"];
  return {
    name: p.name,
    slug: p.slug,
    shape: p.shape,
    mood: p.mood,
    tint: p.tint,
    imageId: p.imageId ?? "",
    active: p.active,
    notes: { vi: p.notesVi, en: p.notesEn },
    tagline: { vi: p.taglineVi, en: p.taglineEn },
    description: { vi: p.descriptionVi, en: p.descriptionEn },
    pyramid: { top: pyr.top, heart: pyr.heart, base: pyr.base },
    variants: [...p.variants].sort((a, b) => a.sizeMl - b.sizeMl).map((v) => ({ id: v.id, sizeMl: v.sizeMl, price: v.price, stock: v.stock })),
  };
}

async function uniqueSku(tx: Tx, slug: string, sizeMl: number) {
  const base = `${slug.toUpperCase()}-${sizeMl}`;
  for (let n = 1; ; n++) {
    const sku = n === 1 ? base : `${base}-${n}`;
    if (!(await tx.variant.findUnique({ where: { sku }, select: { id: true } }))) return sku;
  }
}

async function variantHasOrders(tx: Tx, variantId: string) {
  return (await tx.orderItem.count({ where: { variantId } })) > 0;
}

/** Tạo (id = null, trong cửa hàng storeId) hoặc sửa sản phẩm cùng các dung tích. Trả về id sản phẩm. */
export async function saveProduct(id: string | null, storeId: string, input: ProductInput): Promise<string> {
  return prisma.$transaction(async (tx) => {
    // Sửa: sản phẩm luôn ở cửa hàng của nó
    if (id) storeId = (await tx.product.findUniqueOrThrow({ where: { id }, select: { storeId: true } })).storeId;
    const clash = await tx.product.findUnique({ where: { storeId_slug: { storeId, slug: input.slug } }, select: { id: true } });
    if (clash && clash.id !== id) throw new ProductError("slug", "Slug này đã được sản phẩm khác trong cửa hàng dùng");

    let productId: string;
    if (id) {
      await tx.product.update({ where: { id }, data: productData(input) });
      productId = id;
    } else {
      const last = await tx.product.aggregate({ where: { storeId }, _max: { sortOrder: true } });
      productId = (await tx.product.create({ data: { ...productData(input), storeId, sortOrder: (last._max.sortOrder ?? -1) + 1 } })).id;
    }

    const existing = await tx.variant.findMany({ where: { productId } });
    const byId = new Map(existing.map((v) => [v.id, v]));
    for (const [i, v] of input.variants.entries()) {
      if (v.id && !byId.has(v.id)) throw new ProductError(`variants.${i}.sizeMl`, "Dung tích này không còn tồn tại, hãy tải lại trang");
    }

    // Xoá các dung tích bị bỏ khỏi form (chỉ khi chưa có đơn hàng nào)
    const keep = new Set(input.variants.map((v) => v.id).filter(Boolean));
    for (const v of existing.filter((v) => !keep.has(v.id))) {
      if (await variantHasOrders(tx, v.id)) {
        throw new ProductError("variants", `Không xoá được ${v.sizeMl} ml vì đã có đơn hàng. Hãy giữ lại và để tồn kho 0.`);
      }
      await tx.variant.delete({ where: { id: v.id } });
    }

    // Đổi dung tích giữa các dòng (50 ↔ 100) sẽ đụng ràng buộc unique, nên đặt tạm số âm trước
    const updates = input.variants.filter((v) => v.id);
    for (const [i, v] of updates.entries()) await tx.variant.update({ where: { id: v.id }, data: { sizeMl: -(i + 1) } });

    for (const [i, v] of input.variants.entries()) {
      if (!v.id) {
        await tx.variant.create({ data: { productId, sizeMl: v.sizeMl, price: v.price, stock: v.stock, sku: await uniqueSku(tx, input.slug, v.sizeMl) } });
        continue;
      }
      const loaded = v.stockLoaded ?? byId.get(v.id)!.stock;
      if (v.stock === loaded) {
        // Không sửa tồn kho → không động vào, để đơn mới đặt trong lúc sửa vẫn được tính
        await tx.variant.update({ where: { id: v.id }, data: { sizeMl: v.sizeMl, price: v.price } });
      } else {
        const r = await tx.variant.updateMany({ where: { id: v.id, stock: loaded }, data: { sizeMl: v.sizeMl, price: v.price, stock: v.stock } });
        if (r.count === 0) throw new ProductError(`variants.${i}.stock`, "Tồn kho vừa thay đổi do có đơn mới. Tải lại trang rồi nhập lại.");
      }
    }
    return productId;
  });
}

export async function deleteProduct(id: string) {
  const used = await prisma.orderItem.count({ where: { variant: { productId: id } } });
  if (used > 0) throw new ProductError("", "Sản phẩm đã có đơn hàng nên không xoá được (đơn cũ cần giữ thông tin). Hãy ẩn sản phẩm thay vì xoá.");
  await prisma.product.delete({ where: { id } });
}

export async function moveProduct(id: string, dir: -1 | 1) {
  const product = await prisma.product.findUnique({ where: { id }, select: { storeId: true } });
  if (!product) return;
  const ids = (await prisma.product.findMany({ where: { storeId: product.storeId }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], select: { id: true } })).map((p) => p.id);
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  await prisma.$transaction(ids.map((pid, sortOrder) => prisma.product.update({ where: { id: pid }, data: { sortOrder } })));
}

export async function exportProducts(storeId: string): Promise<ProductInput[]> {
  const rows = await prisma.product.findMany({ where: { storeId }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], include: { variants: true } });
  return rows.map((p) => {
    const { variants, ...rest } = toProductInput(p);
    return { ...rest, variants: variants.map(({ sizeMl, price, stock }) => ({ sizeMl, price, stock })) };
  });
}

/**
 * Nhập sản phẩm từ file thương hiệu, khớp theo slug:
 * - Chưa có → tạo mới (tồn kho lấy từ file).
 * - Đã có → cập nhật nội dung và giá; tồn kho của dung tích sẵn có giữ nguyên (đây là kho thật).
 * - Dung tích không còn trong file → xoá nếu chưa có đơn, có đơn thì để tồn kho 0.
 * - Sản phẩm không có trong file → ẩn (không xoá để giữ lịch sử đơn hàng).
 */
export async function importProducts(storeId: string, products: ProductInput[]) {
  const summary = { created: 0, updated: 0, hidden: 0 };
  await prisma.$transaction(async (tx) => {
    const slugs = new Set(products.map((p) => p.slug));
    for (const [index, p] of products.entries()) {
      const existing = await tx.product.findUnique({ where: { storeId_slug: { storeId, slug: p.slug } }, include: { variants: true } });
      if (!existing) {
        const created = await tx.product.create({ data: { ...productData(p), storeId, sortOrder: index } });
        for (const v of p.variants) {
          await tx.variant.create({ data: { productId: created.id, sizeMl: v.sizeMl, price: v.price, stock: v.stock, sku: await uniqueSku(tx, p.slug, v.sizeMl) } });
        }
        summary.created++;
        continue;
      }
      await tx.product.update({ where: { id: existing.id }, data: { ...productData(p), sortOrder: index } });
      const sizes = new Set(p.variants.map((v) => v.sizeMl));
      for (const v of existing.variants.filter((v) => !sizes.has(v.sizeMl))) {
        if (await variantHasOrders(tx, v.id)) await tx.variant.update({ where: { id: v.id }, data: { stock: 0 } });
        else await tx.variant.delete({ where: { id: v.id } });
      }
      for (const v of p.variants) {
        const match = existing.variants.find((e) => e.sizeMl === v.sizeMl);
        if (match) await tx.variant.update({ where: { id: match.id }, data: { price: v.price } });
        else await tx.variant.create({ data: { productId: existing.id, sizeMl: v.sizeMl, price: v.price, stock: v.stock, sku: await uniqueSku(tx, p.slug, v.sizeMl) } });
      }
      summary.updated++;
    }
    const hidden = await tx.product.updateMany({ where: { storeId, slug: { notIn: [...slugs] }, active: true }, data: { active: false } });
    summary.hidden = hidden.count;
  });
  return summary;
}
