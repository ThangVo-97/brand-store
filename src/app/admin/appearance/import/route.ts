import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import { sniffImage } from "@/lib/media";
import { importProducts } from "@/lib/admin-products";
import { parseSiteFile } from "@/site/file";
import { replaceSite } from "@/site/site";
import { getAdminStore } from "@/lib/admin-store";

const MAX_BYTES = 50 * 1024 * 1024;

/**
 * Nhập file thương hiệu (multipart: file, includeProducts).
 * Route handler thay vì server action: file có ảnh nhúng thường vượt giới hạn 1 MB của server action.
 */
export async function POST(req: NextRequest) {
  if (!(await verifySessionToken((await cookies()).get(ADMIN_COOKIE)?.value))) {
    return NextResponse.json({ message: "Phiên đăng nhập hết hạn, hãy đăng nhập lại." }, { status: 401 });
  }
  const fd = await req.formData().catch(() => null);
  const file = fd?.get("file");
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ message: "Chưa chọn file." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ message: "File quá lớn (tối đa 50 MB)." }, { status: 400 });

  let raw: unknown;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    return NextResponse.json({ message: "File không phải JSON hợp lệ." }, { status: 400 });
  }
  const parsed = parseSiteFile(raw);
  if (!parsed.ok) return NextResponse.json({ message: parsed.error }, { status: 400 });

  // Ảnh nhúng: kiểm tra nội dung thật đúng là ảnh như khai báo
  for (const m of parsed.media) {
    if (sniffImage(new Uint8Array(Buffer.from(m.data, "base64").subarray(0, 16))) !== m.mimeType) {
      return NextResponse.json({ message: `Ảnh “${m.filename}” trong file không hợp lệ.` }, { status: 400 });
    }
  }

  const store = await getAdminStore();
  let productSummary: string | undefined;
  if (fd?.get("includeProducts") === "on") {
    if (!parsed.products) return NextResponse.json({ message: "File này không có sản phẩm. Bỏ chọn “Nhập cả sản phẩm” để chỉ đổi giao diện." }, { status: 400 });
    // Sản phẩm trước: nếu lỗi thì giao diện chưa bị đổi
    const r = await importProducts(store.id, parsed.products);
    productSummary = `${r.created} sản phẩm mới, ${r.updated} cập nhật, ${r.hidden} ẩn đi`;
  }
  await replaceSite(store.id, parsed.brand, parsed.pages, parsed.templates, parsed.media);
  revalidatePath("/", "layout");
  return NextResponse.json({
    ok: true,
    brandName: parsed.brand.name,
    summary: `${parsed.pages.length} trang, ${parsed.templates.length} template, ${parsed.media.length} ảnh`,
    productSummary,
  });
}
