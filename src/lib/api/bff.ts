import "server-only";

import { NextResponse, type NextRequest } from "next/server";
import type { ZodError } from "zod";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { ApiRequestError } from "./errors";

const isProduction = process.env.NODE_ENV === "production";

export function setSessionCookie(
  response: NextResponse,
  token: string,
  maxAgeSeconds: number,
): void {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: Math.max(1, Math.floor(maxAgeSeconds)),
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: "",
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * CSRF defense for mutating Route Handlers: the session cookie is
 * SameSite=Lax, and every POST/PUT/PATCH/DELETE must come from our own origin.
 */
export function rejectCrossOrigin(request: NextRequest): NextResponse | null {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) {
    return NextResponse.json(
      { message: "Request origin could not be verified." },
      { status: 403 },
    );
  }
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return NextResponse.json(
      { message: "Request origin could not be verified." },
      { status: 403 },
    );
  }
  if (originHost !== host) {
    return NextResponse.json(
      { message: "Request origin could not be verified." },
      { status: 403 },
    );
  }
  return null;
}

export function getRequestToken(request: NextRequest): string | null {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  return token?.trim() ? token : null;
}

export function requireRequestToken(request: NextRequest): string {
  const token = getRequestToken(request);
  if (!token) {
    throw new ApiRequestError(401, "Your session has expired. Please sign in again.");
  }
  return token;
}

export async function readJsonBody(request: NextRequest): Promise<unknown> {
  try {
    return (await request.json()) as unknown;
  } catch {
    throw new ApiRequestError(400, "Invalid request body.");
  }
}

export function validationError(error: ZodError): ApiRequestError {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = typeof issue.path[0] === "string" ? issue.path[0] : "form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return new ApiRequestError(400, "Please check the highlighted fields.", fieldErrors);
}

export function errorResponse(error: unknown): NextResponse {
  if (error instanceof ApiRequestError) {
    const body: { message: string; fieldErrors?: Record<string, string> } = {
      message: error.message,
    };
    if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
      body.fieldErrors = error.fieldErrors;
    }
    const response = NextResponse.json(body, { status: error.status });
    if (error.status === 401) clearSessionCookie(response);
    return response;
  }
  console.error("Account BFF error:", error);
  return NextResponse.json(
    { message: "Something went wrong. Please try again." },
    { status: 500 },
  );
}

/** Forward upstream Set-Cookie headers (e.g. the refresh-token cookie). */
export function forwardUpstreamCookies(
  upstream: Response,
  target: NextResponse,
): void {
  const headers = upstream.headers as Headers & {
    getSetCookie?: () => string[];
  };
  const cookies =
    typeof headers.getSetCookie === "function"
      ? headers.getSetCookie()
      : [];
  if (cookies.length > 0) {
    for (const cookie of cookies) target.headers.append("set-cookie", cookie);
    return;
  }
  const single = upstream.headers.get("set-cookie");
  if (single) target.headers.append("set-cookie", single);
}
