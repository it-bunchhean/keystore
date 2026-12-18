/**
 * Typed access to public environment variables.
 * Mocks are ON unless NEXT_PUBLIC_USE_MOCKS is explicitly "false".
 */
export const env = {
  apiBaseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api/v1",
  useMocks: process.env.NEXT_PUBLIC_USE_MOCKS !== "false",
} as const;
