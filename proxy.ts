import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const headers = new Headers(request.headers);
    headers.set("x-daw-admin-path", pathname + search);
    return NextResponse.next({ request: { headers } });
  }

  return intl(request);
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/((?!admin(?:/|$)|auth(?:/|$)|api|trpc|_next|_vercel|.*\\..*).*)",
  ],
};
