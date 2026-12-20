import { z } from "zod";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-zA-Z0-9_.-]+$/;
const PHONE_PATTERN = /^\+[1-9]\d{7,14}$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseIsoDate(value: string): { year: number; month: number; day: number } | null {
  if (!ISO_DATE_PATTERN.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function localTodayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

const nameField = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter your ${label}.`)
    .max(50, `${label[0].toUpperCase()}${label.slice(1)} must be 50 characters or fewer.`);

const emailField = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .max(254, "Email address is too long.")
  .regex(EMAIL_PATTERN, "Enter a valid email address, like you@example.com.");

const dateOfBirthField = z
  .string()
  .trim()
  .refine((value) => parseIsoDate(value) !== null, "Enter a valid date of birth.")
  .refine(
    (value) => {
      const parsed = parseIsoDate(value);
      if (!parsed) return true;
      return value <= localTodayIso();
    },
    "Date of birth cannot be in the future.",
  );

export const genderSchema = z.enum(["MALE", "FEMALE"]);

/** Client form schema (empty strings represent "not selected / not set"). */
export const profileFormSchema = z.object({
  gender: z.enum(["MALE", "FEMALE", ""]),
  firstName: nameField("first name"),
  lastName: nameField("last name"),
  email: emailField,
  dateOfBirth: z.union([z.literal(""), dateOfBirthField]),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

/** Server payload schema for `PUT /api/account/profile`. */
export const updateProfileSchema = z.object({
  gender: genderSchema.nullable(),
  firstName: nameField("first name"),
  lastName: nameField("last name"),
  email: emailField,
  dateOfBirth: dateOfBirthField.nullable(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: z
      .string()
      .min(1, "Enter a new password.")
      .min(8, "New password must be at least 8 characters.")
      .max(72, "New password must be 72 characters or fewer."),
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .superRefine((values, ctx) => {
    if (values.newPassword && values.newPassword === values.currentPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["newPassword"],
        message: "New password must be different from your current password.",
      });
    }
    if (values.confirmPassword && values.confirmPassword !== values.newPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      });
    }
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

const notificationChannelsSchema = z.object({
  email: z.boolean(),
  push: z.boolean(),
});

export const notificationPreferencesSchema = z.object({
  discountAndNewDrops: notificationChannelsSchema,
  orderAndReturnUpdate: notificationChannelsSchema,
});

export const loginBodySchema = z.object({
  email: z.string().trim().min(1, "Enter your email address."),
  password: z.string().min(1, "Enter your password."),
});

export const registerBodySchema = z.object({
  email: emailField,
  username: z
    .string()
    .trim()
    .min(3, "Use 3–30 characters.")
    .max(30, "Use 3–30 characters.")
    .regex(USERNAME_PATTERN, "Use only letters, numbers, dots, dashes, and underscores."),
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .max(72, "Use at most 72 characters."),
  firstName: nameField("first name"),
  lastName: nameField("last name"),
  phoneNumber: z
    .union([z.literal(""), z.string().regex(PHONE_PATTERN, "Use international format, like +85512345678.")])
    .optional(),
});
