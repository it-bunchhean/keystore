import { env } from "@/lib/env";

export class NotImplementedError extends Error {
  constructor(operation: string) {
    super(
      `${operation} is not implemented yet. Connect it to the Spring Boot API, or set NEXT_PUBLIC_USE_MOCKS=true.`,
    );
    this.name = "NotImplementedError";
  }
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function extractErrorMessage(body: unknown, status: number): string {
  if (typeof body === "object" && body !== null) {
    const record = body as Record<string, unknown>;
    if (typeof record.message === "string" && record.message.trim()) {
      return record.message;
    }
    if (typeof record.error === "string" && record.error.trim()) {
      return record.error;
    }
  }
  return `Request failed (${status})`;
}

/**
 * Thin fetch wrapper for the Spring Boot API.
 *
 * Sends cookies for the HTTP-only refresh-token flow and converts backend
 * `ErrorResponse` payloads into a typed `ApiError`.
 */
export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      ...init,
      credentials: "include",
      headers,
      cache: init.cache ?? "no-store",
    });
  } catch {
    throw new ApiError(
      0,
      "Could not connect to the server. Make sure the KeyStore API is running and try again.",
    );
  }

  if (response.status === 204) {
    return undefined as T;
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
    throw new ApiError(
      response.status,
      extractErrorMessage(body, response.status),
      body,
    );
  }

  return body as T;
}
