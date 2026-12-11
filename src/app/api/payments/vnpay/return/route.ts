import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordVnpayResult } from "@/lib/orders";
import { verifyReturn } from "@/lib/vnpay";
import { storeBase } from "@/site/store-path";

/** Khách được VNPay chuyển về đây sau khi thanh toán */
export async function GET(req: NextRequest) {
  const result = verifyReturn(req.nextUrl.searchParams);
  const order = result.orderCode
    ? await prisma.order.findUnique({ where: { code: result.orderCode }, select: { id: true, code: true, total: true, locale: true, store: { select: { slug: true } } } })
    : null;

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? req.nextUrl.origin;
  if (!order) return NextResponse.redirect(`${site}/vi`);

  // IPN là nguồn xác nhận chính. Khách thường về trước khi IPN tới (và local không nhận được IPN),
  // nên ghi nhận luôn ở đây bằng cùng một hàm: gọi lặp lại vẫn an toàn.
  if (result.valid && result.amount === order.total) {
    await recordVnpayResult(order.id, result);
  }
  const locale = order.locale === "en" ? "en" : "vi";
  return NextResponse.redirect(`${site}${storeBase(order.store.slug, locale)}/checkout/success?code=${order.code}`);
}
