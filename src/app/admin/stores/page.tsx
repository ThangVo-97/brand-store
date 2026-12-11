import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { getAdminStore } from "@/lib/admin-store";
import { PRESETS } from "@/site/presets";
import { storeBase } from "@/site/store-path";
import { AdminShell } from "../AdminShell";
import { ConfirmButton } from "../appearance/ui";
import { deleteStoreAction, manageStoreAction } from "./actions";
import { CreateStoreForm, StoreSettingsForm } from "./StoreForms";

const CATALOG_LABEL = { PERFUME: "Nước hoa", SNACK: "Snack" } as const;

/** Danh sách cửa hàng: mỗi cửa hàng có thương hiệu, trang, sản phẩm, giỏ hàng và đơn hàng riêng */
export default async function StoresPage({ searchParams }: { searchParams: Promise<{ created?: string; deleted?: string; error?: string }> }) {
  await requireAdmin();
  const [{ created, deleted, error }, current, stores] = await Promise.all([
    searchParams,
    getAdminStore(),
    prisma.store.findMany({ orderBy: { createdAt: "asc" }, include: { _count: { select: { products: true, orders: true, pages: true } } } }),
  ]);
  stores.sort((a, b) => Number(b.slug === null) - Number(a.slug === null));
  const btn = "border border-ivory/20 px-2.5 py-1.5 text-xs text-sand hover:border-accent-light hover:text-accent-light";

  return (
    <AdminShell active="stores">
      <h1 className="mb-2 font-display text-4xl">Cửa hàng</h1>
      <p className="mb-8 max-w-3xl text-sm text-smoke">
        Mỗi cửa hàng có thương hiệu, landing page, sản phẩm, giỏ hàng và đơn hàng riêng, dùng chung admin và database. Template và ảnh tải lên dùng chung.
        Chọn cửa hàng đang quản lý ở ô “Cửa hàng” trên thanh admin.
      </p>
      {created && <p role="status" className="mb-6 border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">Đã tạo cửa hàng và chuyển sang quản lý cửa hàng này. Trang chủ, thương hiệu và sản phẩm mẫu đã sẵn sàng để sửa.</p>}
      {deleted && <p role="status" className="mb-6 border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">Đã xoá cửa hàng.</p>}
      {error && <p role="alert" className="mb-6 border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}

      <div className="flex flex-col gap-6">
        {stores.map((s) => {
          const base = storeBase(s.slug, "vi");
          const hidden = (to: string) => (<><input type="hidden" name="id" value={s.id} /><input type="hidden" name="to" value={to} /></>);
          return (
            <section key={s.id} id={`store-${s.id}`} className={`flex flex-col gap-5 border p-6 ${s.id === current.id ? "border-accent-light/50 bg-ink-2" : "border-ivory/10"}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="flex flex-wrap items-center gap-3 font-display text-2xl">
                    {s.name}
                    <span className="border border-ivory/20 px-1.5 font-sans text-[11px] text-sand">{CATALOG_LABEL[s.catalog]}</span>
                    {s.id === current.id && <span className="border border-accent-light/50 px-1.5 font-sans text-[11px] text-accent-light">Đang quản lý</span>}
                  </h2>
                  <p className="mt-1 text-xs text-smoke">
                    <a href={base} target="_blank" className="font-mono text-sand hover:text-accent-light">{base} ↗</a> · {s._count.products} sản phẩm · {s._count.pages} trang · {s._count.orders} đơn
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[["/admin", "Đơn hàng"], ["/admin/products", "Sản phẩm"], ["/admin/appearance", "Giao diện"]].map(([to, label]) => (
                    <form key={to} action={manageStoreAction}>{hidden(to)}<button className={btn}>{label}</button></form>
                  ))}
                  {s.slug && (
                    <form action={deleteStoreAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <ConfirmButton message={`Xoá cửa hàng “${s.name}” cùng toàn bộ trang, sản phẩm và người đăng ký nhận tin? Không thể hoàn tác.`} className={`${btn} hover:!border-red-400 hover:!text-red-300`}>Xoá</ConfirmButton>
                    </form>
                  )}
                </div>
              </div>
              <StoreSettingsForm store={{ id: s.id, name: s.name, slug: s.slug, bundleQty: s.bundleQty, bundleDiscount: s.bundleDiscount }} />
            </section>
          );
        })}
      </div>

      <section className="mt-12 flex flex-col gap-5 border border-ivory/10 bg-ink-2 p-6">
        <h2 className="font-display text-2xl">Mở cửa hàng mới</h2>
        <CreateStoreForm presets={Object.entries(PRESETS).map(([key, p]) => ({ key, label: p.label }))} />
      </section>
    </AdminShell>
  );
}
