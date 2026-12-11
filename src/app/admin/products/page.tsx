import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { formatVnd } from "@/lib/format";
import { MOODS } from "@/lib/product-schema";
import { ProductPhoto } from "@/components/ProductPhoto";
import { getAdminStore } from "@/lib/admin-store";
import { unitOf } from "@/site/store";
import { AdminShell } from "../AdminShell";
import { moveProductAction, toggleProduct, updateVariant } from "../actions";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ error?: string; deleted?: string }> }) {
  await requireAdmin();
  const store = await getAdminStore();
  const snack = store.catalog === "SNACK";
  const unit = unitOf(store.catalog);
  const [{ error, deleted }, products] = await Promise.all([
    searchParams,
    prisma.product.findMany({
      where: { storeId: store.id },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: { variants: { orderBy: { sizeMl: "asc" } } },
    }),
  ]);
  const label = (list: readonly { value: string; label: string }[], v: string) => list.find((x) => x.value === v)?.label ?? v;
  const btn = "border border-ivory/20 px-2.5 py-1.5 text-xs text-sand hover:border-accent-light hover:text-accent-light disabled:opacity-30";

  return (
    <AdminShell active="products">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl">Sản phẩm <span className="font-sans text-base text-smoke">· {store.name}</span></h1>
        <Link href="/admin/products/new" className="btn-primary min-h-11 px-5 text-xs">+ Thêm sản phẩm</Link>
      </div>
      {error && <p role="alert" className="mb-6 border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}
      {deleted && <p role="status" className="mb-6 border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">Đã xoá sản phẩm.</p>}

      <div className="flex flex-col gap-6">
        {products.length === 0 && <p className="border border-dashed border-ivory/20 p-10 text-center text-sm text-smoke">Chưa có sản phẩm nào.</p>}
        {products.map((p, i) => {
          const stock = p.variants.reduce((s, v) => s + v.stock, 0);
          return (
            <section key={p.id} className={`flex flex-wrap gap-6 border border-ivory/10 p-6 ${p.active ? "bg-ink-2" : "bg-ink"}`}>
              <ProductPhoto imageId={p.imageId} name={p.name} className={`h-32 w-24 shrink-0 ${p.active ? "" : "opacity-50"}`} />
              <div className="flex min-w-0 flex-1 flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="flex flex-wrap items-center gap-3 font-display text-2xl">
                      <Link href={`/admin/products/${p.id}`} className="hover:text-accent-light">{p.name}</Link>
                      {!p.active && <span className="border border-ivory/20 px-1.5 font-sans text-[11px] text-smoke">đang ẩn</span>}
                      {p.active && stock === 0 && <span className="border border-red-400/40 px-1.5 font-sans text-[11px] text-red-300">hết hàng</span>}
                    </h2>
                    <p className="text-xs text-smoke">/{p.slug}{!snack && ` · ${label(MOODS, p.mood)}`} · {p.notesVi}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(["up", "down"] as const).map((dir) => (
                      <form key={dir} action={moveProductAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="dir" value={dir} />
                        <button disabled={dir === "up" ? i === 0 : i === products.length - 1} className={btn} aria-label={dir === "up" ? "Lên" : "Xuống"}>{dir === "up" ? "↑" : "↓"}</button>
                      </form>
                    ))}
                    <form action={toggleProduct}>
                      <input type="hidden" name="id" value={p.id} />
                      <button className={btn}>{p.active ? "Ẩn" : "Bán lại"}</button>
                    </form>
                    <Link href={`/admin/products/${p.id}`} className={btn}>Sửa</Link>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {p.variants.map((v) => (
                    // key theo giá trị: sau khi lưu, form nhận lại số mới
                    <form key={`${v.id}-${v.price}-${v.stock}`} action={updateVariant} className="flex flex-col gap-2 border border-ivory/10 p-4">
                      <input type="hidden" name="id" value={v.id} />
                      <input type="hidden" name="stockLoaded" value={v.stock} />
                      <p className="text-sm">{v.sizeMl} {unit} <span className="text-xs text-ash">· {v.sku}</span></p>
                      <label className="text-xs text-smoke" htmlFor={`price-${v.id}`}>Giá (VNĐ) · {formatVnd(v.price)}</label>
                      <input id={`price-${v.id}`} name="price" type="number" min={0} step={1000} defaultValue={v.price} className="field min-h-10" />
                      <label className="text-xs text-smoke" htmlFor={`stock-${v.id}`}>Tồn kho</label>
                      <input id={`stock-${v.id}`} name="stock" type="number" min={0} defaultValue={v.stock} className={`field min-h-10 ${v.stock <= 5 ? "border-accent-light" : ""}`} />
                      <button className="btn-ghost min-h-10 px-3 text-xs">Lưu</button>
                    </form>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </AdminShell>
  );
}
