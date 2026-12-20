import "server-only";

import type {
  AccountProfile,
  Gender,
  NotificationChannels,
  NotificationPreferences,
} from "@/types";
import { serverEnv } from "@/lib/env.server";
import { ApiRequestError } from "./errors";

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Some Spring Boot endpoints wrap payloads in `ApiResponse<T>`. */
export function unwrapData(body: unknown): unknown {
  if (isRecord(body) && typeof body.success === "boolean" && "data" in body) {
    return body.data;
  }
  return body;
}

function extractFieldErrors(
  body: unknown,
  message: string,
): Record<string, string> | undefined {
  const errors: Record<string, string> = {};

  if (isRecord(body)) {
    const rawFieldErrors = body.fieldErrors;
    const rawErrors = body.errors;

    if (isRecord(rawFieldErrors)) {
      for (const [field, value] of Object.entries(rawFieldErrors)) {
        if (typeof value === "string" && value.trim()) errors[field] = value;
      }
    } else if (Array.isArray(rawFieldErrors)) {
      for (const item of rawFieldErrors) {
        if (!isRecord(item)) continue;
        const field = item.field ?? item.name ?? item.property;
        const reason = item.reason ?? item.message ?? item.defaultMessage;
        if (typeof field === "string" && typeof reason === "string" && reason.trim()) {
          errors[field] = reason;
        }
      }
    }

    if (Array.isArray(rawErrors)) {
      for (const item of rawErrors) {
        if (!isRecord(item)) continue;
        const field = item.field ?? item.name ?? item.property;
        const reason = item.reason ?? item.message ?? item.defaultMessage;
        if (typeof field === "string" && typeof reason === "string" && reason.trim()) {
          errors[field] = reason;
        }
      }
    }
  }

  // Spring's MethodArgumentNotValidException message: "field: reason; field2: reason".
  if (Object.keys(errors).length === 0 && message) {
    for (const part of message.split(";")) {
      const match = part.trim().match(/^([A-Za-z][A-Za-z0-9_]*):\s*(.+)$/);
      if (match) errors[match[1]] = match[2];
    }
  }

  return Object.keys(errors).length > 0 ? errors : undefined;
}

function defaultMessageForStatus(status: number): string {
  if (status === 400) return "Please check the highlighted fields and try again.";
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You don't have permission to do that.";
  if (status === 404) return "We couldn't find that account.";
  if (status === 409) return "That conflicts with existing account data.";
  return "The account service is unavailable right now. Please try again.";
}

function toApiRequestError(status: number, body: unknown): ApiRequestError {
  const record = isRecord(body) ? body : null;
  const rawMessage =
    record && typeof record.message === "string" && record.message.trim()
      ? record.message.trim()
      : record && typeof record.error === "string" && record.error.trim()
        ? record.error.trim()
        : "";
  const message = rawMessage || defaultMessageForStatus(status);
  const fieldErrors = extractFieldErrors(body, rawMessage);
  return new ApiRequestError(status, message, fieldErrors);
}

export interface UpstreamResult {
  data: unknown;
  response: Response;
}

/**
 * Server-side fetch wrapper for Spring Boot using the server-only
 * `API_BASE_URL`. Used only by Route Handlers and server components.
 */
export async function upstreamFetch(
  path: string,
  init: RequestInit = {},
): Promise<UpstreamResult> {
  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${serverEnv.apiBaseUrl}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });
  } catch {
    throw new ApiRequestError(
      502,
      "Could not connect to the account service. Please try again.",
    );
  }

  if (response.status === 204) {
    return { data: null, response };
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
    throw toApiRequestError(response.status, body);
  }

  return { data: body, response };
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function normalizeGender(value: unknown): Gender | null {
  if (typeof value !== "string") return null;
  const upper = value.trim().toUpperCase();
  return upper === "MALE" || upper === "FEMALE" ? upper : null;
}

function normalizeDateOfBirth(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    const match = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
    return match ? match[1] : null;
  }
  if (Array.isArray(value) && value.length === 3) {
    const [year, month, day] = value;
    if (
      typeof year === "number" &&
      typeof month === "number" &&
      typeof day === "number"
    ) {
      return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }
  }
  return null;
}

/** Maps a Spring Boot user/profile payload to the domain `AccountProfile`. */
export function mapProfileDto(body: unknown): AccountProfile {
  const dto = unwrapData(body);
  if (!isRecord(dto)) {
    throw new ApiRequestError(502, "The account service returned an invalid profile.");
  }
  return {
    id: String(dto.id ?? ""),
    firstName: asString(dto.firstName),
    lastName: asString(dto.lastName),
    gender: normalizeGender(dto.gender),
    email: asString(dto.email),
    phone: asString(dto.phone ?? dto.phoneNumber),
    dateOfBirth: normalizeDateOfBirth(dto.dateOfBirth),
  };
}

export interface ParsedAuthToken {
  accessToken: string;
  expiresInSeconds: number;
}

/** Reads `accessToken` / `expiresIn` out of a login response body. */
export function parseAuthToken(body: unknown): ParsedAuthToken {
  const dto = unwrapData(body);
  if (!isRecord(dto) || typeof dto.accessToken !== "string" || !dto.accessToken.trim()) {
    throw new ApiRequestError(502, "The account service returned an invalid login response.");
  }
  const expires = dto.accessTokenExpiresIn;
  const expiresInSeconds =
    typeof expires === "number" && Number.isFinite(expires) && expires > 0
      ? expires
      : 900;
  return { accessToken: dto.accessToken, expiresInSeconds };
}

function normalizeChannels(value: unknown): NotificationChannels {
  const record = isRecord(value) ? value : {};
  return {
    email: typeof record.email === "boolean" ? record.email : true,
    push: typeof record.push === "boolean" ? record.push : true,
  };
}

export function defaultNotificationPreferences(): NotificationPreferences {
  return {
    discountAndNewDrops: { email: true, push: true },
    orderAndReturnUpdate: { email: true, push: true },
  };
}

/** Normalizes saved preferences, defaulting missing channels to checked. */
export function mapNotificationPreferencesDto(
  body: unknown,
): NotificationPreferences {
  const dto = unwrapData(body);
  if (!isRecord(dto)) return defaultNotificationPreferences();
  return {
    discountAndNewDrops: normalizeChannels(dto.discountAndNewDrops),
    orderAndReturnUpdate: normalizeChannels(dto.orderAndReturnUpdate),
  };
}
