"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE, checkPassword, createSessionToken } from "@/lib/admin-auth";
import { requireAdmin } from "@/lib/admin-guard";
import { changeOrderStatus, OrderError } from "@/lib/orders";
import { productSchema } from "@/lib/product-schema";
import { deleteProduct, moveProduct, ProductError, saveProduct } from "@/lib/admin-products";
import { getAdminStore, setAdminStore } from "@/lib/admin-store";

export async function login(_: { error?: string } | undefined, formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (!(await checkPassword(password))) return { error: "Sai mật khẩu" };
  const { token, maxAge } = await createSessionToken();
  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

/** Đổi cửa hàng đang quản lý, quay lại trang admin đang xem */
export async function switchStoreAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") ?? "");
  if (await prisma.store.findUnique({ where: { id }, select: { id: true } })) await setAdminStore(id);
  const back = String(fd.get("back") ?? "/admin");
  redirect(/^\/admin(\/[\w\-/]*)?$/.test(back) ? back : "/admin");
}

const STATUS = z.enum(["PENDING", "CONFIRMED", "SHIPPING", "COMPLETED", "CANCELLED"]);
const statusSchema = z.object({
  code: z.string(),
  /** Trạng thái lúc admin mở trang – phát hiện đơn đã bị đổi ở nơi khác */
  currentStatus: STATUS,
  status: STATUS,
  paymentStatus: z.enum(["UNPAID", "PAID", "FAILED"]),
});

export async function updateOrder(formData: FormData) {
  await requireAdmin();
  const data = statusSchema.parse(Object.fromEntries(formData));
  const order = await prisma.order.findUniqueOrThrow({ where: { code: data.code }, select: { id: true } });
  let error: OrderError | null = null;
  try {
    await changeOrderStatus(order.id, data.currentStatus, data.status, { paymentStatus: data.paymentStatus });
  } catch (err) {
    if (!(err instanceof OrderError)) throw err;
    error = err;
  }
  revalidatePath(`/admin/orders/${data.code}`);
  revalidatePath("/admin");
  if (error) {
    const qs = new URLSearchParams({ error: error.code, ...(error.detail ? { detail: error.detail } : {}) });
    redirect(`/admin/orders/${data.code}?${qs}`);
  }
  redirect(`/admin/orders/${data.code}`);
}

/* ── Sản phẩm ─────────────────────────────────────────────── */

export type ProductFormResult = { ok?: boolean; message?: string; errors?: Record<string, string>; id?: string };

function refreshProducts() {
  revalidatePath("/", "layout"); // trang khách + admin
}

export async function saveProductAction(id: string | null, payload: unknown): Promise<ProductFormResult> {
  await requireAdmin();
  const parsed = productSchema.safeParse(payload);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[i.path.join(".")] ??= i.message;
    return { errors, message: "Còn ô chưa hợp lệ, xem các chỗ báo đỏ." };
  }
  try {
    const savedId = await saveProduct(id, (await getAdminStore()).id, parsed.data);
    refreshProducts();
    return { ok: true, id: savedId, message: "Đã lưu sản phẩm." };
  } catch (err) {
    if (err instanceof ProductError) return { errors: err.field ? { [err.field]: err.message } : undefined, message: err.message };
    throw err;
  }
}

export async function deleteProductAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  try {
    await deleteProduct(id);
  } catch (err) {
    if (err instanceof ProductError) redirect(`/admin/products?error=${encodeURIComponent(err.message)}`);
    throw err;
  }
  refreshProducts();
  redirect("/admin/products?deleted=1");
}

export async function moveProductAction(fd: FormData) {
  await requireAdmin();
  await moveProduct(String(fd.get("id")), fd.get("dir") === "up" ? -1 : 1);
  refreshProducts();
}

const quickVariantSchema = z.object({
  id: z.string(),
  price: z.coerce.number().int().min(0).max(1_000_000_000),
  stock: z.coerce.number().int().min(0).max(1_000_000),
  stockLoaded: z.coerce.number().int(),
});

/** Sửa nhanh giá + tồn kho ở danh sách sản phẩm */
export async function updateVariant(formData: FormData) {
  await requireAdmin();
  const data = quickVariantSchema.parse(Object.fromEntries(formData));
  if (data.stock === data.stockLoaded) {
    await prisma.variant.update({ where: { id: data.id }, data: { price: data.price } });
  } else {
    // Chỉ ghi tồn kho nếu chưa có đơn nào trừ kho kể từ lúc mở trang
    const r = await prisma.variant.updateMany({ where: { id: data.id, stock: data.stockLoaded }, data: { price: data.price, stock: data.stock } });
    if (r.count === 0) redirect(`/admin/products?error=${encodeURIComponent("Tồn kho vừa thay đổi do có đơn mới, chưa lưu. Đã tải lại số mới, hãy nhập lại.")}`);
  }
  refreshProducts();
}

export async function toggleProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const p = await prisma.product.findUniqueOrThrow({ where: { id }, select: { active: true } });
  await prisma.product.update({ where: { id }, data: { active: !p.active } });
  refreshProducts();
}
