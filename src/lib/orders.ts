import "server-only";
import { prisma } from "./prisma";
import { SHOP, calcShipping } from "./config";
import { generateOrderCode } from "./order-code";
import { getBrand } from "@/site/site";
import type { OrderInput } from "./validation";
import type { OrderStatus, PaymentStatus, Prisma } from "@/generated/prisma/client";

type Tx = Prisma.TransactionClient;
type StockLine = { variantId: string; quantity: number };

export class OrderError extends Error {
  constructor(public code: "variant_not_found" | "out_of_stock" | "conflict" | "store_not_found" | "invalid_pack", public detail?: string) {
    super(code);
  }
}

/** Gộp số lượng theo variant (cùng variant có thể ở nhiều dòng: khắc tên khác nhau) */
function sumByVariant(lines: StockLine[]) {
  const need = new Map<string, number>();
  for (const l of lines) need.set(l.variantId, (need.get(l.variantId) ?? 0) + l.quantity);
  return need;
}

/** Trừ tồn kho có điều kiện; thiếu hàng → ném OrderError để transaction rollback */
async function reserveStock(tx: Tx, lines: StockLine[], nameOf?: (variantId: string) => string | undefined) {
  for (const [variantId, qty] of sumByVariant(lines)) {
    const updated = await tx.variant.updateMany({
      where: { id: variantId, stock: { gte: qty } },
      data: { stock: { decrement: qty } },
    });
    if (updated.count === 0) throw new OrderError("out_of_stock", nameOf?.(variantId) ?? variantId);
  }
}

async function releaseStock(tx: Tx, lines: StockLine[]) {
  for (const [variantId, qty] of sumByVariant(lines)) {
    await tx.variant.update({ where: { id: variantId }, data: { stock: { increment: qty } } });
  }
}

/**
 * Tạo đơn hàng: giá luôn lấy từ database (không tin giá client gửi lên),
 * trừ tồn kho có điều kiện trong cùng một transaction để tránh bán vượt.
 */
export async function createOrder(input: OrderInput) {
  const store = await prisma.store.findUnique({ where: { id: input.storeId }, select: { id: true, catalog: true, bundleQty: true, bundleDiscount: true } });
  if (!store) throw new OrderError("store_not_found");
  const ids = [...new Set(input.items.map((i) => i.variantId))];
  const variants = await prisma.variant.findMany({
    // Chỉ sản phẩm đang bán của đúng cửa hàng này
    where: { id: { in: ids }, product: { active: true, storeId: store.id } },
    include: { product: { select: { name: true } } },
  });
  const byId = new Map(variants.map((v) => [v.id, v]));
  const { orderPrefix } = await getBrand(store.id);
  const snack = store.catalog === "SNACK";

  const lines = input.items.map((item) => {
    const v = byId.get(item.variantId);
    if (!v) throw new OrderError("variant_not_found", item.variantId);
    return {
      variantId: v.id,
      productName: v.product.name,
      sizeMl: v.sizeMl,
      unitPrice: v.price,
      quantity: item.quantity,
      // Snack không khắc tên / gói quà
      engraving: snack ? null : item.engraving?.trim() || null,
      giftWrap: snack ? false : item.giftWrap,
      pack: item.pack || null,
    };
  });

  // Combo: mỗi nhóm cùng `pack` phải đủ đúng số lượng của cửa hàng
  const packs = new Map<string, number>();
  for (const l of lines) if (l.pack) packs.set(l.pack, (packs.get(l.pack) ?? 0) + l.quantity);
  for (const [pack, n] of packs) if (n !== store.bundleQty) throw new OrderError("invalid_pack", pack);

  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const giftFee = lines.reduce((s, l) => s + (l.giftWrap ? SHOP.giftWrapFee * l.quantity : 0), 0);
  const discount = Math.min(subtotal, packs.size * store.bundleDiscount);
  const shippingFee = calcShipping(subtotal - discount);
  const total = subtotal - discount + giftFee + shippingFee;

  return prisma.$transaction(async (tx) => {
    await reserveStock(tx, lines, (id) => byId.get(id)?.product.name);

    // Thử lại nếu trùng mã (rất hiếm)
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateOrderCode(orderPrefix);
      const exists = await tx.order.findUnique({ where: { code }, select: { id: true } });
      if (exists) continue;
      return tx.order.create({
        data: {
          code,
          storeId: store.id,
          paymentMethod: input.paymentMethod,
          customerName: input.customerName,
          phone: input.phone,
          email: input.email,
          address: input.address,
          province: input.province,
          note: input.note || null,
          subtotal,
          giftFee,
          discount,
          shippingFee,
          total,
          locale: input.locale,
          items: { create: lines },
        },
        select: { code: true, total: true, paymentMethod: true, locale: true },
      });
    }
    throw new Error("Could not generate a unique order code");
  });
}

/**
 * Admin đổi trạng thái đơn. `from` là trạng thái admin đang nhìn thấy: nếu đơn đã bị đổi
 * ở nơi khác (tab khác, IPN, job huỷ đơn) thì báo "conflict" thay vì ghi đè.
 * Sang "Đã huỷ" → hoàn tồn kho; rời "Đã huỷ" → trừ tồn kho lại (thiếu hàng thì không cho).
 */
export async function changeOrderStatus(
  orderId: string,
  from: OrderStatus,
  to: OrderStatus,
  data: { paymentStatus?: PaymentStatus } = {},
) {
  await prisma.$transaction(async (tx) => {
    const updated = await tx.order.updateMany({ where: { id: orderId, status: from }, data: { status: to, ...data } });
    if (updated.count === 0) throw new OrderError("conflict");
    if (from === to) return;

    const items = await tx.orderItem.findMany({ where: { orderId }, select: { variantId: true, quantity: true, productName: true } });
    if (to === "CANCELLED") await releaseStock(tx, items);
    else if (from === "CANCELLED") await reserveStock(tx, items, (id) => items.find((i) => i.variantId === id)?.productName);
  });
}

/**
 * Ghi nhận kết quả VNPay (dùng chung cho IPN và Return URL, gọi nhiều lần vẫn an toàn).
 * - Thành công: PAID, và PENDING → CONFIRMED.
 * - Thất bại: FAILED; nếu đơn còn PENDING thì huỷ luôn và hoàn tồn kho.
 */
export async function recordVnpayResult(orderId: string, result: { success: boolean; transactionNo: string | null }) {
  await prisma.$transaction(async (tx) => {
    if (result.success) {
      await tx.order.updateMany({
        where: { id: orderId, paymentStatus: { not: "PAID" } },
        data: { paymentStatus: "PAID", paymentRef: result.transactionNo },
      });
      await tx.order.updateMany({ where: { id: orderId, status: "PENDING" }, data: { status: "CONFIRMED" } });
      return;
    }
    const cancelled = await tx.order.updateMany({
      where: { id: orderId, paymentStatus: "UNPAID", status: "PENDING" },
      data: { paymentStatus: "FAILED", status: "CANCELLED" },
    });
    if (cancelled.count > 0) {
      await releaseStock(tx, await tx.orderItem.findMany({ where: { orderId } }));
    } else {
      await tx.order.updateMany({ where: { id: orderId, paymentStatus: "UNPAID" }, data: { paymentStatus: "FAILED" } });
    }
  });
}

/**
 * Huỷ các đơn VNPay / chuyển khoản quá hạn chưa thanh toán và hoàn tồn kho.
 * Đơn COD không bị động tới. Gọi định kỳ qua /api/cron/expire-orders.
 */
export async function cancelExpiredOrders(now = new Date()) {
  const minutesAgo = (m: number) => new Date(now.getTime() - m * 60_000);
  const expired = await prisma.order.findMany({
    where: {
      status: "PENDING",
      paymentStatus: { not: "PAID" },
      OR: [
        { paymentMethod: "VNPAY", createdAt: { lt: minutesAgo(SHOP.unpaidVnpayMinutes) } },
        { paymentMethod: "BANK_TRANSFER", createdAt: { lt: minutesAgo(SHOP.unpaidBankTransferHours * 60) } },
      ],
    },
    select: { id: true },
  });

  let cancelled = 0;
  for (const { id } of expired) {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: { id, status: "PENDING", paymentStatus: { not: "PAID" } },
        data: { status: "CANCELLED" },
      });
      if (updated.count === 0) return; // vừa được thanh toán / admin vừa xử lý
      await releaseStock(tx, await tx.orderItem.findMany({ where: { orderId: id } }));
      cancelled++;
    });
  }
  return { cancelled };
}
