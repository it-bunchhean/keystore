export type Gender = "MALE" | "FEMALE";

/**
 * Account profile returned by `GET /api/users/me` (through the Next.js BFF).
 * `phone` is the login identity and is never editable from the profile form.
 * `dateOfBirth` is an ISO calendar date (`YYYY-MM-DD`) or `null` when unset.
 */
export interface AccountProfile {
  id: string;
  firstName: string;
  lastName: string;
  gender: Gender | null;
  email: string;
  phone: string;
  dateOfBirth: string | null;
}

export interface UpdateProfilePayload {
  firstName: string;
  lastName: string;
  gender: Gender | null;
  email: string;
  dateOfBirth: string | null;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface NotificationChannels {
  email: boolean;
  push: boolean;
}

export interface NotificationPreferences {
  discountAndNewDrops: NotificationChannels;
  orderAndReturnUpdate: NotificationChannels;
}

/** Safe user shape exposed to client components (no tokens or credentials). */
export type SessionUser = Pick<
  AccountProfile,
  "id" | "firstName" | "lastName" | "email" | "phone"
>;

export interface AccountErrorBody {
  message: string;
  fieldErrors?: Record<string, string>;
}
