import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import { isStoreSlug, MAIN_STORE_PARAM, MAIN_STORE_ROUTES } from "@/site/store-path";

/**
 * Đường dẫn khách → route nội bộ:
 *   /vi/…                 → /s/_/vi/…            (cửa hàng chính)
 *   /<shop>/vi/…          → /s/<shop>/vi/…       (cửa hàng khác)
 *   /[<shop>/]vi/p/<trang> → /landing/<store>/vi/<trang> (landing page phụ, layout riêng)
 * Thiếu ngôn ngữ thì chuyển hướng thêm vào: / → /vi, /cart → /vi/cart, /<shop> → /<shop>/vi.
 */
function preferredLocale(req: NextRequest): Locale {
  const preferred = req.cookies.get("NEXT_LOCALE")?.value;
  const accept = req.headers.get("accept-language") ?? "";
  return preferred && isLocale(preferred) ? preferred : accept.toLowerCase().startsWith("en") ? "en" : defaultLocale;
}

function rewrite(req: NextRequest, pathname: string) {
  const url = req.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.rewrite(url);
}

function redirect(req: NextRequest, pathname: string) {
  const url = req.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.redirect(url);
}

const notFound = (req: NextRequest) => rewrite(req, `/s/${MAIN_STORE_PARAM}/vi/__not_found__`);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Admin: bắt buộc đăng nhập (trừ trang login)
  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") return NextResponse.next();
    const ok = await verifySessionToken(req.cookies.get(ADMIN_COOKIE)?.value);
    if (!ok) return NextResponse.redirect(new URL("/admin/login", req.url));
    return NextResponse.next();
  }

  const seg = pathname.split("/").filter(Boolean);
  // Route nội bộ không truy cập trực tiếp
  if (seg[0] === "s" || seg[0] === "landing") return notFound(req);

  let store: string;
  let locale: string;
  let rest: string[];
  if (seg[0] && isLocale(seg[0])) {
    [store, locale, rest] = [MAIN_STORE_PARAM, seg[0], seg.slice(1)];
  } else if (seg[0] && seg[1] && isLocale(seg[1]) && isStoreSlug(seg[0])) {
    [store, locale, rest] = [seg[0], seg[1], seg.slice(2)];
  } else if (seg.length === 0 || MAIN_STORE_ROUTES.has(seg[0]) || !isStoreSlug(seg[0])) {
    return redirect(req, `/${preferredLocale(req)}${pathname === "/" ? "" : pathname}`);
  } else {
    // /<shop>/… thiếu ngôn ngữ (cửa hàng không tồn tại → trang báo không tìm thấy)
    return redirect(req, `/${seg[0]}/${preferredLocale(req)}${seg.length > 1 ? `/${seg.slice(1).join("/")}` : ""}`);
  }

  if (rest[0] === "p" && rest.length === 2) return rewrite(req, `/landing/${store}/${locale}/${rest[1]}`);
  return rewrite(req, `/s/${store}/${locale}${rest.length ? `/${rest.join("/")}` : ""}`);
}

export const config = {
  // Bỏ qua API, ảnh (/media), file tĩnh, nội bộ Next, và 2 route tải file lớn của admin
  // (tự kiểm tra đăng nhập; đi qua middleware sẽ bị giới hạn kích thước body)
  matcher: ["/((?!api|media|admin/media|admin/appearance/import|_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)"],
};
