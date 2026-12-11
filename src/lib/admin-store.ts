import "server-only";
import { cookies } from "next/headers";
import { getStoreById, type StoreInfo } from "@/site/store";
import { MAIN_STORE_ID } from "@/site/store-path";

/** Cửa hàng admin đang quản lý (sản phẩm, đơn hàng, giao diện). Lưu trong cookie, mặc định cửa hàng chính. */
export const ADMIN_STORE_COOKIE = "admin-store";

export async function getAdminStore(): Promise<StoreInfo> {
  const id = (await cookies()).get(ADMIN_STORE_COOKIE)?.value;
  const store = (id && (await getStoreById(id))) || (await getStoreById(MAIN_STORE_ID));
  if (!store) throw new Error("Main store missing – run `npm run db:deploy`");
  return store;
}

export async function setAdminStore(id: string) {
  (await cookies()).set(ADMIN_STORE_COOKIE, id, { httpOnly: true, sameSite: "lax", path: "/admin", maxAge: 60 * 60 * 24 * 365 });
}
