import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { MAIN_STORE_ID } from "@/site/store-path";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(120),
  locale: z.enum(["vi", "en"]).default("vi"),
  storeId: z.string().min(1).max(40).default(MAIN_STORE_ID),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation" }, { status: 400 });
  if (!(await prisma.store.findUnique({ where: { id: parsed.data.storeId }, select: { id: true } }))) return NextResponse.json({ error: "validation" }, { status: 400 });
  await prisma.subscriber.upsert({
    where: { storeId_email: { storeId: parsed.data.storeId, email: parsed.data.email } },
    update: {},
    create: parsed.data,
  });
  return NextResponse.json({ ok: true });
}
