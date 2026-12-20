import { NextResponse, type NextRequest } from "next/server";
import {
  errorResponse,
  forwardUpstreamCookies,
  readJsonBody,
  rejectCrossOrigin,
  setSessionCookie,
  validationError,
} from "@/lib/api/bff";
import { mockLogin } from "@/lib/api/mock-account";
import { parseAuthToken, upstreamFetch } from "@/lib/api/upstream";
import { serverEnv } from "@/lib/env.server";
import { loginBodySchema } from "@/lib/validation/account";

export async function POST(request: NextRequest): Promise<NextResponse> {
  const crossOrigin = rejectCrossOrigin(request);
  if (crossOrigin) return crossOrigin;

  try {
    const parsed = loginBodySchema.safeParse(await readJsonBody(request));
    if (!parsed.success) throw validationError(parsed.error);

    if (serverEnv.useMockApi) {
      const token = mockLogin(parsed.data.email, parsed.data.password);
      const response = NextResponse.json({ authenticated: true });
      setSessionCookie(response, token.accessToken, token.expiresInSeconds);
      return response;
    }

    const { data, response: upstream } = await upstreamFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: parsed.data.email.trim(),
        password: parsed.data.password,
      }),
    });
    const token = parseAuthToken(data);

    const response = NextResponse.json({ authenticated: true });
    setSessionCookie(response, token.accessToken, token.expiresInSeconds);
    // Preserve any refresh-token cookie the backend sets.
    forwardUpstreamCookies(upstream, response);
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}

export const dynamic = "force-dynamic";
