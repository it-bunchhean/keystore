import "server-only";

/**
 * Server-only environment configuration for Route Handlers and server code.
 * `API_BASE_URL` intentionally has no NEXT_PUBLIC_ prefix and is never sent to
 * the browser.
 */
export const serverEnv = {
  apiBaseUrl: (
    process.env.API_BASE_URL ?? "http://localhost:8080/api/v1"
  ).replace(/\/+$/, ""),
  useMockApi: process.env.USE_MOCK_API === "true",
} as const;
