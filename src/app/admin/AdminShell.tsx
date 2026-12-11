import Link from "next/link";
import { logout, switchStoreAction } from "./actions";
import { getBrand } from "@/site/site";
import { listStores } from "@/site/store";
import { storeBase } from "@/site/store-path";
import { getAdminStore } from "@/lib/admin-store";

type Tab = "orders" | "products" | "appearance" | "stores";

/** Khung admin: chọn cửa hàng đang quản lý + các tab. Đơn hàng, sản phẩm, giao diện đều theo cửa hàng đang chọn. */
export async function AdminShell({ children, active, back }: { children: React.ReactNode; active: Tab; back?: string }) {
  const [current, stores] = await Promise.all([getAdminStore(), listStores()]);
  const brand = await getBrand(current.id);
  const tab = (href: string, label: string, on: boolean) => (
    <Link href={href} className={`px-3 py-2 text-sm ${on ? "bg-ivory text-ink" : "text-sand hover:text-accent-light"}`}>{label}</Link>
  );
  const home = { orders: "/admin", products: "/admin/products", appearance: "/admin/appearance", stores: "/admin/stores" }[active];
  return (
    <div className="min-h-screen">
      <header className="border-b border-ivory/10 bg-ink-2">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex flex-wrap items-center gap-6">
            <span className="font-display text-xl tracking-[0.2em]">{brand.wordmark} · ADMIN</span>
            <form action={switchStoreAction} className="flex items-center gap-2" data-store-switch>
              <label htmlFor="admin-store" className="text-xs uppercase tracking-[0.15em] text-smoke">Cửa hàng</label>
              <select id="admin-store" name="id" defaultValue={current.id} className="field min-h-9 py-1 text-sm">
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>{s.name || s.id}{s.slug ? ` (/${s.slug})` : " (chính)"}</option>
                ))}
              </select>
              <input type="hidden" name="back" value={back ?? home} />
              <button className="border border-ivory/20 px-2.5 py-1.5 text-xs text-sand hover:border-accent-light hover:text-accent-light">Chuyển</button>
            </form>
            <nav className="flex flex-wrap gap-1">
              {tab("/admin", "Đơn hàng", active === "orders")}
              {tab("/admin/products", "Sản phẩm", active === "products")}
              {tab("/admin/appearance", "Giao diện", active === "appearance")}
              {tab("/admin/stores", "Cửa hàng", active === "stores")}
            </nav>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <a href={storeBase(current.slug, "vi")} target="_blank" className="text-smoke hover:text-accent-light">Xem cửa hàng ↗</a>
            <form action={logout}><button className="text-smoke hover:text-accent-light">Đăng xuất</button></form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}

export const STATUS_LABEL: Record<string, string> = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  SHIPPING: "Đang giao",
  COMPLETED: "Hoàn thành",
  CANCELLED: "Đã huỷ",
};
export const PAYMENT_LABEL: Record<string, string> = { COD: "COD", BANK_TRANSFER: "Chuyển khoản", VNPAY: "VNPay" };
export const PAYMENT_STATUS_LABEL: Record<string, string> = { UNPAID: "Chưa thanh toán", PAID: "Đã thanh toán", FAILED: "Thất bại" };
