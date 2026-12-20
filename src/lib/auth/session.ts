import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import type { AccountProfile } from "@/types";
import { fetchProfileByToken } from "@/lib/api/account-server";
import { SESSION_COOKIE } from "./constants";

/**
 * Resolves the signed-in customer from the httpOnly JWT cookie by calling
 * Spring Boot `GET /api/users/me` through the server-side BFF helper.
 *
 * Cached per request with React `cache()` so layouts and pages can both call
 * it without duplicating the upstream request. Returns `null` for guests,
 * expired sessions, or when the account service is unreachable.
 */
export const getCurrentUser = cache(async (): Promise<AccountProfile | null> => {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token?.trim()) return null;
  try {
    return await fetchProfileByToken(token);
  } catch {
    return null;
  }
});
