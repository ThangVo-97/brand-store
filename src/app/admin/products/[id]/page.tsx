import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { toProductInput } from "@/lib/admin-products";
import { AdminShell } from "../../AdminShell";
import { EMPTY_PRODUCT, ProductForm } from "../ProductForm";

/** /admin/products/new → tạo mới; /admin/products/<id> → sửa */
export default async function ProductEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const isNew = id === "new";
  const row = isNew ? null : await prisma.product.findUnique({ where: { id }, include: { variants: true } });
  if (!isNew && !row) notFound();

  const initial = row
    ? (() => {
        const input = toProductInput(row);
        const sku = new Map(row.variants.map((v) => [v.id, v.sku]));
        return { ...input, variants: input.variants.map((v) => ({ ...v, stockLoaded: v.stock, sku: sku.get(v.id!) })) };
      })()
    : EMPTY_PRODUCT;

  return (
    <AdminShell active="products">
      <Link href="/admin/products" className="text-sm text-smoke hover:text-accent-light">← Danh sách sản phẩm</Link>
      <div className="mb-8 mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl">{row ? row.name : "Sản phẩm mới"}</h1>
        {row?.active && <a href={`/vi/products/${row.slug}`} target="_blank" className="text-sm text-smoke hover:text-accent-light">Xem trên web ↗</a>}
      </div>
      {saved && <p role="status" className="mb-6 border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">Đã lưu sản phẩm. Website đã cập nhật.</p>}
      {/* key: sau khi lưu, form nạp lại dữ liệu mới từ database */}
      <ProductForm key={saved ?? "initial"} id={row?.id ?? null} initial={initial} />
    </AdminShell>
  );
}
