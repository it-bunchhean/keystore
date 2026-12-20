import type { AccountProfile, AuthResult, AuthUser } from "@/types";
import type { AuthService } from "../contracts";
import { ApiRequestError } from "@/lib/api/errors";

interface ErrorBody {
  message?: unknown;
}

async function bffFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiRequestError(
      0,
      "Could not connect to the server. Make sure the KeyStore API is running and try again.",
    );
  }

  const text = await response.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text) as unknown;
    } catch {
      body = null;
    }
  }

  if (!response.ok) {
    const record =
      typeof body === "object" && body !== null ? (body as ErrorBody) : null;
    const message =
      record && typeof record.message === "string" && record.message.trim()
        ? record.message
        : `Request failed (${response.status})`;
    throw new ApiRequestError(response.status, message);
  }

  return body as T;
}

function mapProfileToAuthUser(profile: AccountProfile): AuthUser {
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ");
  return {
    id: profile.id,
    username: profile.email.split("@")[0] ?? profile.email,
    name: fullName || profile.email,
    email: profile.email,
    firstName: profile.firstName || null,
    lastName: profile.lastName || null,
    phoneNumber: profile.phone || null,
    roles: [],
  };
}

/**
 * Customer auth goes through the Next.js BFF Route Handlers
 * (`/api/auth/login`, `/api/auth/register`), which forward to Spring Boot and
 * keep the JWT in an httpOnly cookie. The browser never sees the token.
 */
export const authApi: AuthService = {
  async login(payload) {
    await bffFetch<{ authenticated: true }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return { authenticated: true };
  },

  async register(payload) {
    const profile = await bffFetch<AccountProfile>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return mapProfileToAuthUser(profile);
  },
};
