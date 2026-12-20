import type {
  AccountErrorBody,
  AccountProfile,
  ChangePasswordPayload,
  NotificationPreferences,
  UpdateProfilePayload,
} from "@/types";
import { ApiRequestError } from "./errors";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseErrorBody(body: unknown): AccountErrorBody {
  if (!isRecord(body)) return { message: "Request failed. Please try again." };
  const message =
    typeof body.message === "string" && body.message.trim()
      ? body.message
      : "Request failed. Please try again.";
  let fieldErrors: Record<string, string> | undefined;
  if (isRecord(body.fieldErrors)) {
    const entries = Object.entries(body.fieldErrors).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    );
    if (entries.length > 0) fieldErrors = Object.fromEntries(entries);
  }
  return { message, fieldErrors };
}

async function accountRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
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
      "Could not reach the server. Check your connection and try again.",
    );
  }

  if (response.status === 401) {
    // The BFF cleared the invalid cookie; send the browser to the login prompt.
    if (typeof window !== "undefined") {
      const next = `${window.location.pathname}${window.location.search}`;
      window.location.assign(`/?auth=login&next=${encodeURIComponent(next)}`);
    }
    throw new ApiRequestError(401, "Your session has expired. Please sign in again.");
  }

  if (response.status === 204) return undefined as T;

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
    const parsed = parseErrorBody(body);
    throw new ApiRequestError(response.status, parsed.message, parsed.fieldErrors);
  }

  return body as T;
}

/**
 * Typed browser client for account features. It only talks to the Next.js BFF
 * Route Handlers under `/api/account/*`; the JWT never leaves the httpOnly
 * cookie and Spring Boot is never called directly from the browser.
 */
export const accountApi = {
  getProfile(): Promise<AccountProfile> {
    return accountRequest<AccountProfile>("/api/account/profile");
  },

  updateProfile(payload: UpdateProfilePayload): Promise<AccountProfile> {
    return accountRequest<AccountProfile>("/api/account/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  changePassword(payload: ChangePasswordPayload): Promise<void> {
    return accountRequest<void>("/api/account/password", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  getNotificationPreferences(): Promise<NotificationPreferences> {
    return accountRequest<NotificationPreferences>(
      "/api/account/notification-preferences",
    );
  },

  updateNotificationPreferences(
    preferences: NotificationPreferences,
  ): Promise<NotificationPreferences> {
    return accountRequest<NotificationPreferences>(
      "/api/account/notification-preferences",
      {
        method: "PUT",
        body: JSON.stringify(preferences),
      },
    );
  },
};
