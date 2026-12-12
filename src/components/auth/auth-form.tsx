"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services";

export type AuthMode = "login" | "register";

type FieldKey = "name" | "email" | "password" | "confirm";
type FieldErrors = Partial<Record<FieldKey, string>>;

const FIELD_ORDER: FieldKey[] = ["name", "email", "password", "confirm"];

const copy = {
  login: {
    submit: "Sign in",
    submitting: "Signing in…",
    switchText: "New to KeyStore?",
    switchLabel: "Create an account",
    switchHref: "/register",
  },
  register: {
    submit: "Create account",
    submitting: "Creating account…",
    switchText: "Already have an account?",
    switchLabel: "Sign in",
    switchHref: "/login",
  },
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

type Values = Record<FieldKey, string>;

function validate(mode: AuthMode, values: Values): FieldErrors {
  const errors: FieldErrors = {};

  if (mode === "register" && values.name.trim().length < 2) {
    errors.name = "Enter your full name.";
  }

  if (!values.email.trim()) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address, like you@example.com.";
  }

  if (!values.password) {
    errors.password = "Enter your password.";
  } else if (mode === "register" && values.password.length < MIN_PASSWORD_LENGTH) {
    // Only enforce length on sign-up so existing users with older passwords can still sign in.
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (mode === "register" && values.confirm !== values.password) {
    errors.confirm = "Passwords do not match.";
  }

  return errors;
}

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

function Field({ id, label, error, hint, action, children }: FieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {action}
      </div>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="text-xs text-red-600 dark:text-red-400"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function AuthForm({
  mode,
  onModeChange,
  onSuccess,
}: {
  mode: AuthMode;
  onModeChange?: (mode: AuthMode) => void;
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const baseId = useId();
  const [values, setValues] = useState<Values>({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const text = copy[mode];
  const id = (name: string) => `${baseId}-${name}`;

  // Switching between sign in / create account should not carry over stale errors.
  useEffect(() => {
    setErrors({});
    setFormError(null);
    setShowPassword(false);
  }, [mode]);

  const update =
    (key: FieldKey) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setValues((current) => ({ ...current, [key]: value }));
      setErrors((current) => ({
        ...current,
        [key]: undefined,
        ...(key === "password" ? { confirm: undefined } : {}),
      }));
      setFormError(null);
    };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);

    const nextErrors = validate(mode, values);
    setErrors(nextErrors);

    const firstInvalid = FIELD_ORDER.find((key) => nextErrors[key]);
    if (firstInvalid) {
      // Move focus to the first problem so keyboard and screen-reader users land on it.
      document.getElementById(id(firstInvalid))?.focus();
      return;
    }

    const email = values.email.trim();

    setSubmitting(true);
    try {
      if (mode === "login") {
        await authService.login({ email, password: values.password });
      } else {
        await authService.register({
          name: values.name.trim(),
          email,
          password: values.password,
        });
      }
      if (onSuccess) onSuccess();
      else router.push("/");
    } catch (error) {
      setFormError(
        error instanceof Error && error.message
          ? error.message
          : mode === "login"
            ? "We couldn't sign you in. Check your email and password and try again."
            : "We couldn't create your account. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const fieldProps = (key: FieldKey, hasHint = false) => {
    const describedBy = [
      errors[key] ? `${id(key)}-error` : null,
      hasHint && !errors[key] ? `${id(key)}-hint` : null,
    ]
      .filter(Boolean)
      .join(" ");

    return {
      "aria-invalid": errors[key] ? true : undefined,
      "aria-describedby": describedBy || undefined,
    };
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5" aria-busy={submitting}>
      {mode === "register" && (
        <Field id={id("name")} label="Full name" error={errors.name}>
          <Input
            id={id("name")}
            name="name"
            className="rounded-none"
            autoComplete="name"
            autoCapitalize="words"
            required
            disabled={submitting}
            value={values.name}
            onChange={update("name")}
            {...fieldProps("name")}
          />
        </Field>
      )}

      <Field id={id("email")} label="Email" error={errors.email}>
        <Input
          id={id("email")}
          name="email"
          type="email"
          inputMode="email"
          className="rounded-none"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          disabled={submitting}
          placeholder="you@example.com"
          value={values.email}
          onChange={update("email")}
          {...fieldProps("email")}
        />
      </Field>

      <Field
        id={id("password")}
        label="Password"
        error={errors.password}
        hint={
          mode === "register"
            ? `Use at least ${MIN_PASSWORD_LENGTH} characters.`
            : undefined
        }
        action={
          mode === "login" ? (
            <Link
              href="/forgot-password"
              className="text-xs text-muted-foreground hover:underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Forgot password?
            </Link>
          ) : undefined
        }
      >
        <div className="relative">
          <Input
            id={id("password")}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            disabled={submitting}
            className="pr-11 rounded-none"
            value={values.password}
            onChange={update("password")}
            {...fieldProps("password", mode === "register")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </Field>

      {mode === "register" && (
        <Field id={id("confirm")} label="Confirm password" error={errors.confirm}>
          <Input
            id={id("confirm")}
            name="confirm-password"
            className="rounded-none"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            disabled={submitting}
            value={values.confirm}
            onChange={update("confirm")}
            {...fieldProps("confirm")}
          />
        </Field>
      )}

      {formError && (
        <p
          className="border border-red-600/30 bg-red-600/5 px-3 py-2 text-sm text-red-600 dark:text-red-400"
          role="alert"
        >
          {formError}
        </p>
      )}

      <Button
        type="submit"
        variant="solid"
        size="lg"
        className="mt-1 w-full rounded-none"
        disabled={submitting}
      >
        {submitting && <Loader2 className="animate-spin" aria-hidden="true" />}
        {submitting ? text.submitting : text.submit}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {text.switchText}{" "}
        {onModeChange ? (
          <button
            type="button"
            onClick={() => onModeChange(mode === "login" ? "register" : "login")}
            disabled={submitting}
            className="font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {text.switchLabel}
          </button>
        ) : (
          <Link
            href={text.switchHref}
            className="font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {text.switchLabel}
          </Link>
        )}
      </p>
    </form>
  );
}
