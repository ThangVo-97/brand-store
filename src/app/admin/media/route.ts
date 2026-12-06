import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import { MediaError, saveMedia } from "@/lib/media";

/**
 * GET: danh sách ảnh đã tải (cho ô chọn ảnh). POST: tải ảnh lên (multipart, field "file").
 * Dùng route handler thay vì server action vì server action giới hạn body 1 MB.
 */
async function isAdmin() {
  return verifySessionToken((await cookies()).get(ADMIN_COOKIE)?.value);
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const items = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    select: { id: true, filename: true, size: true, createdAt: true },
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Chưa chọn file." }, { status: 400 });
  try {
    return NextResponse.json({ item: await saveMedia(file) });
  } catch (err) {
    if (err instanceof MediaError) return NextResponse.json({ error: err.message }, { status: 400 });
    throw err;
  }
}
