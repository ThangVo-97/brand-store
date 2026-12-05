import { NextResponse, type NextRequest } from "next/server";
import { cancelExpiredOrders } from "@/lib/orders";

/**
 * Huỷ đơn VNPay / chuyển khoản quá hạn chưa thanh toán và hoàn tồn kho.
 * Gọi định kỳ (ví dụ 15 phút/lần) với header: Authorization: Bearer <CRON_SECRET>
 * Vercel Cron tự gửi header này khi có biến CRON_SECRET.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await cancelExpiredOrders());
}
