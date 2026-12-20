import "server-only";

import type {
  AccountProfile,
  Gender,
  NotificationPreferences,
  UpdateProfilePayload,
} from "@/types";
import { ApiRequestError } from "./errors";
import { defaultNotificationPreferences } from "./upstream";

/**
 * In-memory mock upstream used when `USE_MOCK_API=true`.
 * It exists so account flows can be exercised before the Spring Boot account
 * endpoints are available. State lives on `globalThis` so it survives across
 * Route Handler bundles in dev, and resets when the server restarts.
 */

interface MockUser {
  id: string;
  firstName: string;
  lastName: string;
  gender: Gender | null;
  email: string;
  phone: string;
  dateOfBirth: string | null;
  password: string;
  preferences: NotificationPreferences;
}

interface MockState {
  users: Map<string, MockUser>;
  sessions: Map<string, string>;
  nextId: number;
}

const GLOBAL_KEY = "__keystoreMockAccountState";

function createInitialState(): MockState {
  const demo: MockUser = {
    id: "1",
    firstName: "Dara",
    lastName: "Sok",
    gender: "MALE",
    email: "demo@keystore.dev",
    phone: "+855 12 345 678",
    dateOfBirth: "1996-04-12",
    password: "keystore123",
    preferences: defaultNotificationPreferences(),
  };
  return {
    users: new Map([[demo.id, demo]]),
    sessions: new Map(),
    nextId: 2,
  };
}

function getState(): MockState {
  const scope = globalThis as unknown as Record<string, unknown>;
  if (!scope[GLOBAL_KEY]) {
    scope[GLOBAL_KEY] = createInitialState();
  }
  return scope[GLOBAL_KEY] as MockState;
}

function clonePreferences(preferences: NotificationPreferences): NotificationPreferences {
  return {
    discountAndNewDrops: { ...preferences.discountAndNewDrops },
    orderAndReturnUpdate: { ...preferences.orderAndReturnUpdate },
  };
}

function toProfile(user: MockUser): AccountProfile {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    gender: user.gender,
    email: user.email,
    phone: user.phone,
    dateOfBirth: user.dateOfBirth,
  };
}

function issueSession(userId: string): string {
  const token = `mock.${crypto.randomUUID()}`;
  getState().sessions.set(token, userId);
  return token;
}

function requireUser(token: string): MockUser {
  const state = getState();
  const userId = state.sessions.get(token);
  const user = userId ? state.users.get(userId) : undefined;
  if (!user) {
    throw new ApiRequestError(401, "Your session has expired. Please sign in again.");
  }
  return user;
}

export function mockLogin(
  email: string,
  password: string,
): { accessToken: string; expiresInSeconds: number } {
  const normalizedEmail = email.trim().toLowerCase();
  const state = getState();
  const user = [...state.users.values()].find(
    (candidate) => candidate.email === normalizedEmail,
  );
  if (!user || user.password !== password) {
    throw new ApiRequestError(401, "Invalid email or password.");
  }
  return { accessToken: issueSession(user.id), expiresInSeconds: 900 };
}

export function mockRegister(input: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
}): AccountProfile {
  const state = getState();
  const email = input.email.trim().toLowerCase();
  const existing = [...state.users.values()].some((u) => u.email === email);
  if (existing) {
    throw new ApiRequestError(409, "An account with this email already exists.", {
      email: "An account with this email already exists.",
    });
  }
  const user: MockUser = {
    id: String(state.nextId++),
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    gender: null,
    email,
    phone: input.phoneNumber?.trim() ?? "",
    dateOfBirth: null,
    password: input.password,
    preferences: defaultNotificationPreferences(),
  };
  state.users.set(user.id, user);
  return toProfile(user);
}

export function mockLogout(token: string): void {
  getState().sessions.delete(token);
}

export function mockGetProfile(token: string): AccountProfile {
  return toProfile(requireUser(token));
}

export function mockUpdateProfile(
  token: string,
  payload: UpdateProfilePayload,
): AccountProfile {
  const user = requireUser(token);
  user.firstName = payload.firstName;
  user.lastName = payload.lastName;
  user.gender = payload.gender;
  user.email = payload.email;
  user.dateOfBirth = payload.dateOfBirth;
  return toProfile(user);
}

export function mockChangePassword(
  token: string,
  currentPassword: string,
  newPassword: string,
): void {
  const user = requireUser(token);
  if (user.password !== currentPassword) {
    throw new ApiRequestError(400, "Current password is incorrect.", {
      currentPassword: "Current password is incorrect.",
    });
  }
  user.password = newPassword;
}

export function mockGetNotificationPreferences(
  token: string,
): NotificationPreferences {
  return clonePreferences(requireUser(token).preferences);
}

export function mockUpdateNotificationPreferences(
  token: string,
  preferences: NotificationPreferences,
): NotificationPreferences {
  const user = requireUser(token);
  user.preferences = clonePreferences(preferences);
  return clonePreferences(user.preferences);
}
