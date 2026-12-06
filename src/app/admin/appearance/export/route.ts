import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ensureSite, exportSite } from "@/site/site";
import { exportProducts } from "@/lib/admin-products";

/** Tải file JSON chứa toàn bộ thương hiệu + landing page + sản phẩm, để lưu trữ hoặc nhập vào web khác */
export async function GET() {
  await requireAdmin();
  await ensureSite(); // chưa cài đặt → xuất bộ mẫu đang hiển thị
  const data = { ...(await exportSite()), products: await exportProducts() };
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
