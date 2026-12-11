import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ensureSite, exportSite } from "@/site/site";
import { exportProducts } from "@/lib/admin-products";
import { getAdminStore } from "@/lib/admin-store";

/** Tải file JSON của cửa hàng đang chọn: thương hiệu + landing page + sản phẩm, để lưu trữ hoặc nhập vào cửa hàng/web khác */
export async function GET() {
  await requireAdmin();
  const store = await getAdminStore();
  await ensureSite(store.id); // chưa cài đặt → xuất bộ mẫu đang hiển thị
  const data = { ...(await exportSite(store.id)), products: await exportProducts(store.id) };
  const slug = data.brand.name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "brand";
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}-${date}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
