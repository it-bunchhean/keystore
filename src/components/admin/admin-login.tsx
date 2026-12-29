"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminSession } from "@/components/admin/admin-session";
import { ADMIN_DEMO_EMAIL, ADMIN_DEMO_PASSWORD } from "@/lib/admin";
import { env } from "@/lib/env";

type FieldKey = "email" | "password";
type FieldErrors = Partial<Record<FieldKey, string>>;

interface Values {
  email: string;
  password: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: Values): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.email.trim()) {
    errors.email = "Enter your admin email address.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address, like you@keystore.dev.";
  }

  if (!values.password) {
    errors.password = "Enter your password.";
  }

  return errors;
}

export function AdminLogin() {
  const baseId = useId();
  const { signIn } = useAdminSession();
  const [values, setValues] = useState<Values>({ email: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const id = (field: FieldKey) => `${baseId}-${field}`;

  const update =
    (field: FieldKey) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setValues((current) => ({ ...current, [field]: value }));
      setErrors((current) => ({ ...current, [field]: undefined }));
      setFormError(null);
    };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);

    const nextErrors = validate(values);
    setErrors(nextErrors);
    const firstInvalid = (["email", "password"] as FieldKey[]).find(
      (field) => nextErrors[field],
    );
    if (firstInvalid) {
      document.getElementById(id(firstInvalid))?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await signIn({
        email: values.email.trim(),
        password: values.password,
      });
    } catch (error) {
      setFormError(
        error instanceof Error && error.message
          ? error.message
          : "We couldn't sign you in. Check your details and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <Logo />
          <Link
            href="/"
            className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Back to store
          </Link>
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-5 py-14 sm:px-8">
        <section
          aria-labelledby="admin-login-heading"
          className="w-full max-w-md border border-border bg-background p-7 shadow-soft sm:p-9 rounded-sm"
        >
          <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            Store administration
          </p>
          <h1
            id="admin-login-heading"
            className="mt-3 text-3xl font-medium tracking-tightest sm:text-4xl"
          >
            Admin access
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Sign in with an administrator account to process orders, manage
            inventory, and review customers.
          </p>

          <form
            onSubmit={onSubmit}
            noValidate
            className="mt-8 space-y-5"
            aria-busy={submitting}
          >
            <div className="space-y-2">
              <Label htmlFor={id("email")}>Admin email</Label>
              <Input
                id={id("email")}
                name="email"
                type="email"
                inputMode="email"
                className="rounded-sm"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                disabled={submitting}
                placeholder="you@keystore.dev"
                value={values.email}
                onChange={update("email")}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? `${id("email")}-error` : undefined}
              />
              {errors.email && (
                <p
                  id={`${id("email")}-error`}
                  role="alert"
                  className="text-xs text-red-600 dark:text-red-400"
                >
                  {errors.email}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor={id("password")}>Password</Label>
              <div className="relative">
                <Input
                  id={id("password")}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  disabled={submitting}
                  className="rounded-sm pr-11"
                  value={values.password}
                  onChange={update("password")}
                  aria-invalid={errors.password ? true : undefined}
                  aria-describedby={
                    errors.password ? `${id("password")}-error` : undefined
                  }
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p
                  id={`${id("password")}-error`}
                  role="alert"
                  className="text-xs text-red-600 dark:text-red-400"
                >
                  {errors.password}
                </p>
              )}
            </div>

            {formError && (
              <p
                role="alert"
                className="border border-red-600/30 bg-red-600/5 px-3 py-2 text-sm text-red-600 dark:text-red-400 rounded-sm"
              >
                {formError}
              </p>
            )}

            <Button
              type="submit"
              variant="solid"
              size="lg"
              className="w-full rounded-sm"
              disabled={submitting}
            >
              {submitting && <Loader2 className="animate-spin" aria-hidden="true" />}
              {submitting ? "Checking access…" : "Sign in to dashboard"}
            </Button>
          </form>

          {env.useMocks && (
            <div className="mt-6 border border-dashed border-border bg-surface/50 p-4 rounded-sm">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Demo administrator
              </p>
              <dl className="mt-3 space-y-1 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-muted-foreground">Email</dt>
                  <dd className="font-medium">{ADMIN_DEMO_EMAIL}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-muted-foreground">Password</dt>
                  <dd className="font-medium tabular-nums">{ADMIN_DEMO_PASSWORD}</dd>
                </div>
              </dl>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4 w-full rounded-sm"
                onClick={() => {
                  setValues({
                    email: ADMIN_DEMO_EMAIL,
                    password: ADMIN_DEMO_PASSWORD,
                  });
                  setErrors({});
                  setFormError(null);
                }}
                disabled={submitting}
              >
                Fill demo credentials
              </Button>
            </div>
          )}

          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
            Customer accounts cannot access this area. Administrator access is
            enforced by the KeyStore backend once the API is connected.
          </p>
        </section>
      </div>
    </div>
  );
}
