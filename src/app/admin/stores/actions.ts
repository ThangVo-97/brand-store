"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { setAdminStore } from "@/lib/admin-store";
import { createStoreFromPreset } from "@/site/site";
import { PRESETS } from "@/site/presets";
import { MAIN_STORE_ID, storeSlugSchema } from "@/site/store-path";

export type StoreFormResult = { ok?: boolean; message?: string; errors?: Record<string, string> };

const url = "/admin/stores";
const name = z.string().trim().min(1, "Không được để trống").max(60, "Tối đa 60 ký tự");
const money = z.coerce.number({ message: "Phải là số" }).int("Phải là số nguyên").min(0, "Không âm").max(100_000_000);
const qty = z.coerce.number({ message: "Phải là số" }).int("Phải là số nguyên").min(2, "Tối thiểu 2").max(9, "Tối đa 9");

function errorsOf(e: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of e.issues) out[i.path.join(".")] ??= i.message;
  return out;
}

/** Tạo cửa hàng mới từ bộ mẫu (thương hiệu, trang chủ, sản phẩm mẫu), rồi chuyển admin sang cửa hàng đó */
export async function createStoreAction(_: StoreFormResult | undefined, fd: FormData): Promise<StoreFormResult> {
  await requireAdmin();
  const parsed = z.object({ name, slug: storeSlugSchema, preset: z.string() }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { errors: errorsOf(parsed.error), message: "Còn ô chưa hợp lệ." };
  const preset = PRESETS[parsed.data.preset];
  if (!preset) return { errors: { preset: "Chọn một bộ mẫu" }, message: "Còn ô chưa hợp lệ." };
  if (await prisma.store.findUnique({ where: { slug: parsed.data.slug }, select: { id: true } })) {
    return { errors: { slug: "Cửa hàng khác đang dùng đường dẫn này" }, message: "Đường dẫn bị trùng." };
  }
  const id = await createStoreFromPreset({ name: parsed.data.name, slug: parsed.data.slug }, preset);
  await setAdminStore(id);
  revalidatePath("/", "layout");
  redirect(`${url}?created=${id}`);
}

/** Sửa tên, đường dẫn, combo */
export async function saveStoreAction(_: StoreFormResult | undefined, fd: FormData): Promise<StoreFormResult> {
  await requireAdmin();
  const id = String(fd.get("id") ?? "");
  const store = await prisma.store.findUnique({ where: { id }, select: { id: true } });
  if (!store) return { message: "Không tìm thấy cửa hàng." };
  const main = id === MAIN_STORE_ID;
  const schema = z.object({ name, slug: main ? z.any() : storeSlugSchema, bundleQty: qty, bundleDiscount: money });
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { errors: errorsOf(parsed.error), message: "Còn ô chưa hợp lệ." };
  const { name: n, slug, bundleQty, bundleDiscount } = parsed.data;
  if (!main) {
    const clash = await prisma.store.findUnique({ where: { slug }, select: { id: true } });
    if (clash && clash.id !== id) return { errors: { slug: "Cửa hàng khác đang dùng đường dẫn này" }, message: "Đường dẫn bị trùng." };
  }
  await prisma.store.update({ where: { id }, data: { name: n, bundleQty, bundleDiscount, ...(!main && { slug }) } });
  revalidatePath("/", "layout");
  return { ok: true, message: "Đã lưu cửa hàng." };
}

/** Chuyển sang quản lý cửa hàng này */
export async function manageStoreAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") ?? "");
  if (await prisma.store.findUnique({ where: { id }, select: { id: true } })) await setAdminStore(id);
  redirect(String(fd.get("to") ?? "/admin"));
}

/** Xoá cửa hàng (không phải cửa hàng chính, chưa có đơn hàng): xoá luôn trang, sản phẩm, người đăng ký */
export async function deleteStoreAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") ?? "");
  if (id === MAIN_STORE_ID) redirect(`${url}?error=${encodeURIComponent("Không xoá được cửa hàng chính.")}`);
  const orders = await prisma.order.count({ where: { storeId: id } });
  if (orders > 0) redirect(`${url}?error=${encodeURIComponent(`Cửa hàng đã có ${orders} đơn hàng nên không xoá được (cần giữ lịch sử đơn).`)}`);
  await prisma.$transaction(async (tx) => {
    await tx.store.update({ where: { id }, data: { homePageId: null } });
    await tx.product.deleteMany({ where: { storeId: id } }); // dung tích xoá theo (cascade)
    await tx.store.delete({ where: { id } }); // trang, người đăng ký xoá theo (cascade)
  });
  await setAdminStore(MAIN_STORE_ID);
  revalidatePath("/", "layout");
  redirect(`${url}?deleted=1`);
}
