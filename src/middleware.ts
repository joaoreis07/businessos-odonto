import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const authPages = new Set(["/login", "/register"]);

/** Align with Auth.js: __Secure- prefix only when the app URL is HTTPS. */
function isSecureAuthCookie() {
  const base = process.env.AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "";
  return base.startsWith("https://");
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
    secureCookie: isSecureAuthCookie(),
  });

  const isLoggedIn = Boolean(token?.sub);
  const isAppRoute = pathname.startsWith("/app");
  const isReceiptRoute = pathname.startsWith("/recibo");
  const isPlatformRoute = pathname.startsWith("/platform");
  const isAuthPage = authPages.has(pathname);

  if (isAppRoute && !isLoggedIn) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(loginUrl);
  }

  if ((isReceiptRoute || isPlatformRoute) && !isLoggedIn) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage) {
    return isLoggedIn
      ? NextResponse.redirect(new URL("/app", request.url))
      : NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/recibo/:path*", "/platform/:path*", "/login", "/register"],
};
