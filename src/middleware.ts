import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, defaultLocale, isLocale } from "@/i18n/config";
import { SESSION_COOKIE, parseSessionToken } from "@/lib/session";

function localeFromPath(pathname: string) {
  const segment = pathname.split("/")[1];
  return isLocale(segment) ? segment : null;
}

function detectLocale(request: NextRequest) {
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  // Mặc định luôn vi (yêu cầu chủ dự án); chỉ nhớ lựa chọn tường minh qua cookie.
  return isLocale(cookie) ? cookie : defaultLocale;
}

function publicBase(request: NextRequest) {
  // cloudflared tunnel đổi Host thành localhost:3000 → không tin nextUrl.origin
  return process.env.PUBLIC_SITE_URL ?? request.nextUrl.origin;
}

async function adminGuard(request: NextRequest, pathname: string) {
  const base = publicBase(request);
  const raw = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await parseSessionToken(raw);
  if (pathname === "/admin/login") {
    if (session) return NextResponse.redirect(new URL("/admin", base));
    return NextResponse.next();
  }
  if (!session) {
    return NextResponse.redirect(new URL("/admin/login", base));
  }
  return NextResponse.next();
}

// Tiền tố đường dẫn /vi, /en; ghi nhớ lựa chọn bằng cookie.
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Khu /admin không theo tiền tố locale (PLAN §11: admin tự xây trong Next.js)
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return adminGuard(request, pathname);
  }

  const fromPath = localeFromPath(pathname);
  const detected = detectLocale(request);

  if (fromPath) {
    // Truyền locale của URL xuống render (request đầu tiên chưa có cookie)
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-dch-locale", fromPath);
    const response = NextResponse.next({ request: { headers: requestHeaders } });
    const current = request.cookies.get(LOCALE_COOKIE)?.value;
    if (current !== fromPath) {
      response.cookies.set(LOCALE_COOKIE, fromPath, {
        path: "/",
        maxAge: 365 * 24 * 60 * 60,
        sameSite: "lax",
      });
    }
    return response;
  }

  // Location tuyệt đối từ PUBLIC_SITE_URL: cloudflared tunnel đổi Host thành
  // localhost:3000 nên không tin nextUrl.origin; Next 15.5 bắt Location tuyệt đối.
  const target = `/${detected}${pathname === "/" ? "" : pathname}`;
  const base = publicBase(request);
  const response = NextResponse.redirect(new URL(target, base));
  response.cookies.set(LOCALE_COOKIE, detected, {
    path: "/",
    maxAge: 365 * 24 * 60 * 60,
    sameSite: "lax",
  });
  return response;
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
