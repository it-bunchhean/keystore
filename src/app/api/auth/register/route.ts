import { NextResponse, type NextRequest } from "next/server";
import {
  errorResponse,
  forwardUpstreamCookies,
  readJsonBody,
  rejectCrossOrigin,
  setSessionCookie,
  validationError,
} from "@/lib/api/bff";
import { mockLogin, mockRegister } from "@/lib/api/mock-account";
import {
  mapProfileDto,
  parseAuthToken,
  upstreamFetch,
} from "@/lib/api/upstream";
import { serverEnv } from "@/lib/env.server";
import { registerBodySchema } from "@/lib/validation/account";

export async function POST(request: NextRequest): Promise<NextResponse> {
  const crossOrigin = rejectCrossOrigin(request);
  if (crossOrigin) return crossOrigin;

  try {
    const parsed = registerBodySchema.safeParse(await readJsonBody(request));
    if (!parsed.success) throw validationError(parsed.error);
    const { email, username, password, firstName, lastName, phoneNumber } =
      parsed.data;

    if (serverEnv.useMockApi) {
      const profile = mockRegister({
        email,
        password,
        firstName,
        lastName,
        phoneNumber,
      });
      const token = mockLogin(email, password);
      const response = NextResponse.json(profile, { status: 201 });
      setSessionCookie(response, token.accessToken, token.expiresInSeconds);
      return response;
    }

    const { data } = await upstreamFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email,
        username,
        password,
        firstName,
        lastName,
        ...(phoneNumber ? { phoneNumber } : {}),
      }),
    });
    const profile = mapProfileDto(data);
    const response = NextResponse.json(profile, { status: 201 });

    // Spring Boot's register endpoint returns the user only. Sign the new
    // account in server-side so the header switches to the logged-in state.
    try {
      const login = await upstreamFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      const token = parseAuthToken(login.data);
      setSessionCookie(response, token.accessToken, token.expiresInSeconds);
      forwardUpstreamCookies(login.response, response);
    } catch {
      // Account was created; the user can still sign in manually.
    }

    return response;
  } catch (error) {
    return errorResponse(error);
  }
}

export const dynamic = "force-dynamic";
