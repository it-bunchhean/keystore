import { NextResponse, type NextRequest } from "next/server";
import {
  clearSessionCookie,
  forwardUpstreamCookies,
  rejectCrossOrigin,
} from "@/lib/api/bff";
import { mockLogout } from "@/lib/api/mock-account";
import { upstreamFetch } from "@/lib/api/upstream";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { serverEnv } from "@/lib/env.server";

export async function POST(request: NextRequest): Promise<NextResponse> {
  const crossOrigin = rejectCrossOrigin(request);
  if (crossOrigin) return crossOrigin;

  const token = request.cookies.get(SESSION_COOKIE)?.value ?? "";
  let upstreamResponse: Response | null = null;

  if (serverEnv.useMockApi) {
    if (token) mockLogout(token);
  } else {
    const headers: Record<string, string> = {};
    const cookieHeader = request.headers.get("cookie");
    if (cookieHeader) headers.Cookie = cookieHeader;
    if (token) headers.Authorization = `Bearer ${token}`;
    try {
      const result = await upstreamFetch("/auth/logout", {
        method: "POST",
        headers,
      });
      upstreamResponse = result.response;
    } catch {
      // Always clear the local session even if the backend is unreachable.
    }
  }

  const response = new NextResponse(null, { status: 204 });
  clearSessionCookie(response);
  if (upstreamResponse) forwardUpstreamCookies(upstreamResponse, response);
  return response;
}

export const dynamic = "force-dynamic";
