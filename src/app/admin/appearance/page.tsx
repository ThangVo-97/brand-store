import { requireAdmin } from "@/lib/admin-guard";
import { getBrand } from "@/site/site";
import { PRESETS } from "@/site/presets";
import { getAdminStore } from "@/lib/admin-store";
import { AdminShell } from "../AdminShell";
import { applyPresetAction } from "./actions";
import { BrandForm } from "./BrandForm";
import { ImportForm } from "./SiteTransfer";
import { AppearanceTabs, ConfirmButton } from "./ui";

export default async function AppearancePage({ searchParams }: { searchParams: Promise<{ switched?: string; v?: string; products?: string; summary?: string }> }) {
  await requireAdmin();
  const store = await getAdminStore();
  const [brand, { switched, v, products, summary }] = await Promise.all([getBrand(store.id), searchParams]);

  return (
    <AdminShell active="appearance">
      <h1 className="mb-6 font-display text-4xl">Giao diện <span className="font-sans text-base text-smoke">· {store.name}</span></h1>
      <AppearanceTabs active="brand" />
      {switched && (
        <p role="status" className="mb-6 border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
          Đã chuyển sang thương hiệu “{switched}”. Website đã cập nhật.{summary && ` (${summary})`}{products && ` Sản phẩm: ${products}.`}
        </p>
      )}

      {/* key đổi sau khi nhập file / áp dụng bộ mẫu → form nạp lại giá trị mới. Lưu thường thì giữ nguyên form. */}
      <BrandForm key={v ?? "initial"} brand={brand} />

      <section className="mt-14 flex flex-col gap-6 border border-ivory/10 bg-ink-2 p-6">
        <div>
          <h2 className="font-display text-2xl">Đổi thương hiệu</h2>
          <p className="mt-1 text-sm text-smoke">
            Một file gồm thương hiệu của cửa hàng “{store.name}”, tất cả landing page (kèm thương hiệu riêng của từng trang), template, ảnh đang dùng và danh sách sản phẩm. Đơn hàng không nằm trong file. Nhập file sẽ thay toàn bộ trang của cửa hàng này (cửa hàng khác không bị ảnh hưởng).
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          <div className="flex flex-col gap-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-smoke">1. Xuất bản hiện tại</h3>
            <p className="text-sm text-ash">Lưu lại làm bản sao lưu, hoặc mang sang website khác.</p>
            <a href="/admin/appearance/export" className="btn-ghost min-h-10 w-fit px-4 text-xs">Tải file JSON</a>
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-smoke">2. Nhập file brand khác</h3>
            <ImportForm />
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-smoke">Bộ mẫu có sẵn</h3>
            {Object.entries(PRESETS).filter(([, p]) => p.catalog === store.catalog).map(([key, p]) => (
              <form key={key} action={applyPresetAction}>
                <input type="hidden" name="preset" value={key} />
                <ConfirmButton
                  message={`Thay thương hiệu và toàn bộ landing page của cửa hàng “${store.name}” bằng bộ mẫu “${p.label}”? Nên tải file JSON bản hiện tại về trước.`}
                  className="btn-ghost min-h-10 px-4 text-xs"
                >
                  Áp dụng: {p.label}
                </ConfirmButton>
              </form>
            ))}
          </div>
        </div>
      </section>
    </AdminShell>
  );
}
