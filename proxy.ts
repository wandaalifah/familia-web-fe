import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_LOGIN_PATH = "/admin/login";
const ADMIN_SESSION_COOKIES = ["admin_access_token", "admin_refresh_token"];

/**
 * Keeps visitors without an admin session out of the admin pages. This is only a
 * page guard: the API still has to verify the token and the role on every call.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasAdminSession = ADMIN_SESSION_COOKIES.some((name) =>
    request.cookies.has(name),
  );

  if (pathname === ADMIN_LOGIN_PATH || hasAdminSession) {
    return NextResponse.next();
  }

  const loginUrl = new URL(ADMIN_LOGIN_PATH, request.url);
  loginUrl.searchParams.set("redirectTo", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: "/admin/:path*",
};
