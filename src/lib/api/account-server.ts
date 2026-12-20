import "server-only";

import { cookies } from "next/headers";
import type {
  AccountProfile,
  NotificationPreferences,
  UpdateProfilePayload,
} from "@/types";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { serverEnv } from "@/lib/env.server";
import { ApiRequestError } from "./errors";
import {
  mockChangePassword,
  mockGetNotificationPreferences,
  mockGetProfile,
  mockUpdateNotificationPreferences,
  mockUpdateProfile,
} from "./mock-account";
import {
  mapNotificationPreferencesDto,
  mapProfileDto,
  upstreamFetch,
} from "./upstream";

function bearer(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

export async function fetchProfileByToken(token: string): Promise<AccountProfile> {
  if (serverEnv.useMockApi) return mockGetProfile(token);
  const { data } = await upstreamFetch("/users/me", {
    headers: bearer(token),
  });
  return mapProfileDto(data);
}

export async function updateProfileByToken(
  token: string,
  payload: UpdateProfilePayload,
): Promise<AccountProfile> {
  if (serverEnv.useMockApi) return mockUpdateProfile(token, payload);
  const { data } = await upstreamFetch("/users/me", {
    method: "PUT",
    headers: bearer(token),
    body: JSON.stringify(payload),
  });
  return mapProfileDto(data);
}

export async function changePasswordByToken(
  token: string,
  payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  },
): Promise<void> {
  if (serverEnv.useMockApi) {
    mockChangePassword(token, payload.currentPassword, payload.newPassword);
    return;
  }
  try {
    await upstreamFetch("/users/me/password", {
      method: "PUT",
      headers: bearer(token),
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (
      error instanceof ApiRequestError &&
      error.status === 400 &&
      (!error.fieldErrors || !error.fieldErrors.currentPassword) &&
      /current password/i.test(error.message)
    ) {
      throw new ApiRequestError(400, error.message, {
        ...error.fieldErrors,
        currentPassword: error.fieldErrors?.newPassword
          ? "Current password is incorrect."
          : error.message,
      });
    }
    throw error;
  }
}

export async function fetchNotificationPreferencesByToken(
  token: string,
): Promise<NotificationPreferences> {
  if (serverEnv.useMockApi) return mockGetNotificationPreferences(token);
  const { data } = await upstreamFetch("/users/me/notification-preferences", {
    headers: bearer(token),
  });
  return mapNotificationPreferencesDto(data);
}

export async function updateNotificationPreferencesByToken(
  token: string,
  preferences: NotificationPreferences,
): Promise<NotificationPreferences> {
  if (serverEnv.useMockApi) {
    return mockUpdateNotificationPreferences(token, preferences);
  }
  const { data } = await upstreamFetch("/users/me/notification-preferences", {
    method: "PUT",
    headers: bearer(token),
    body: JSON.stringify(preferences),
  });
  // A 204 response keeps the values the client just sent.
  if (data === null) return preferences;
  return mapNotificationPreferencesDto(data);
}

/**
 * Server Component helper for the notifications page. Returns `null` when the
 * session is missing or rejected so the page can redirect to the login prompt.
 */
export async function getNotificationPreferencesForCurrentUser(): Promise<NotificationPreferences | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token?.trim()) return null;
  try {
    return await fetchNotificationPreferencesByToken(token);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 401) return null;
    throw error;
  }
}
