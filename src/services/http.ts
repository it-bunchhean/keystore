import { env } from "@/lib/env";

export class NotImplementedError extends Error {
  constructor(operation: string) {
    super(
      `${operation} is not implemented yet. Connect it to the Spring Boot API, or set NEXT_PUBLIC_USE_MOCKS=true.`,
    );
    this.name = "NotImplementedError";
  }
}

/**
 * Placeholder HTTP client for the future Spring Boot backend.
 *
 * TODO(spring-boot): replace the body with a real `fetch` call:
 *   - prefix `path` with `env.apiBaseUrl`
 *   - send/receive JSON
 *   - map non-2xx responses to a typed ApiError
 *   - add auth handling once the backend defines it
 */
export async function apiFetch<T>(
  path: string,
  _init?: RequestInit,
): Promise<T> {
  throw new NotImplementedError(`apiFetch(${env.apiBaseUrl}${path})`);
}
