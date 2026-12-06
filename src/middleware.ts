import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "@/lib/i18n/config";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Admin: bắt buộc đăng nhập (trừ trang login)
  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") return NextResponse.next();
    const ok = await verifySessionToken(req.cookies.get(ADMIN_COOKIE)?.value);
    if (!ok) return NextResponse.redirect(new URL("/admin/login", req.url));
    return NextResponse.next();
  }

  // Landing page phụ: /vi/p/<slug> chạy bằng layout riêng (thương hiệu riêng của trang)
  const landing = pathname.match(/^\/(vi|en)\/p\/([^/]+)\/?$/);
  if (landing) return NextResponse.rewrite(new URL(`/landing/${landing[1]}/${landing[2]}${req.nextUrl.search}`, req.url));
  // Đường dẫn nội bộ không truy cập trực tiếp
  const internal = pathname.match(/^\/landing\/(vi|en)\/([^/]+)\/?$/);
  if (internal) return NextResponse.redirect(new URL(`/${internal[1]}/p/${internal[2]}`, req.url));
  if (pathname.startsWith("/landing")) return NextResponse.rewrite(new URL("/vi/__not_found__", req.url));

  // Trang khách: luôn có tiền tố /vi hoặc /en
  const first = pathname.split("/")[1] ?? "";
  if (isLocale(first)) return NextResponse.next();

  const preferred = req.cookies.get("NEXT_LOCALE")?.value;
  const accept = req.headers.get("accept-language") ?? "";
  const locale = preferred && isLocale(preferred) ? preferred : accept.toLowerCase().startsWith("en") ? "en" : defaultLocale;

  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Bỏ qua API, ảnh (/media), file tĩnh, nội bộ Next, và 2 route tải file lớn của admin
  // (tự kiểm tra đăng nhập; đi qua middleware sẽ bị giới hạn kích thước body)
  matcher: ["/((?!api|media|admin/media|admin/appearance/import|_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)"],
};
