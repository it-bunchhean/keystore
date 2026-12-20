import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/constants";

/**
 * Fast pre-check for account routes: if the session cookie is missing, bounce
 * to the home page with the login prompt open. Real authorization still
 * happens in `account/layout.tsx` (server-side) and in Spring Boot (401).
 */
export function middleware(request: NextRequest): NextResponse {
  if (request.cookies.get(SESSION_COOKIE)?.value.trim()) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  const next = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  url.pathname = "/";
  url.search = "";
  url.searchParams.set("auth", "login");
  url.searchParams.set("next", next);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/account", "/account/:path*"],
};
