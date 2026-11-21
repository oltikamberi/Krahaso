import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SELLER_COOKIE } from "@/lib/seller-session";

function isEnglishPath(pathname: string): boolean {
  return pathname === "/en" || pathname.startsWith("/en/");
}

function stripEnglishPrefix(pathname: string): string {
  if (pathname === "/en") return "/";
  if (pathname.startsWith("/en/")) {
    const stripped = pathname.slice(3);
    return stripped.startsWith("/") ? stripped : `/${stripped}`;
  }
  return pathname;
}

/**
 * Locale rewrite (/en → same page) plus seller-dashboard auth.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isEn = isEnglishPath(pathname);
  const locale = isEn ? "en" : "sq";
  const internalPath = isEn ? stripEnglishPrefix(pathname) : pathname;

  if (internalPath.startsWith("/panel") && !request.cookies.has(SELLER_COOKIE)) {
    const login = new URL(isEn ? "/en/hyrje" : "/hyrje", request.url);
    login.searchParams.set("next", internalPath);
    return NextResponse.redirect(login);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-locale", locale);

  if (isEn) {
    const url = request.nextUrl.clone();
    url.pathname = internalPath;
    return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)",
  ],
};
