"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services";

type AuthMode = "login" | "register";

type FieldErrors = Partial<Record<"name" | "email" | "password" | "confirm", string>>;

const copy = {
  login: {
    submit: "Sign in",
    switchText: "New to KeyStore?",
    switchLabel: "Create an account",
    switchHref: "/register",
  },
  register: {
    submit: "Create account",
    switchText: "Already have an account?",
    switchLabel: "Sign in",
    switchHref: "/login",
  },
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(
  mode: AuthMode,
  values: { name: string; email: string; password: string; confirm: string },
): FieldErrors {
  const errors: FieldErrors = {};
  if (mode === "register" && values.name.trim().length < 2) {
    errors.name = "Enter your full name.";
  }
  if (!EMAIL_PATTERN.test(values.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (values.password.length < 8) {
    errors.password = "Use at least 8 characters.";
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
  children: React.ReactNode;
}

function Field({ id, label, error, children }: FieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const baseId = useId();
  const [values, setValues] = useState({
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

  const update =
    (key: keyof typeof values) => (event: React.ChangeEvent<HTMLInputElement>) =>
      setValues((current) => ({ ...current, [key]: event.target.value }));

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nextErrors = validate(mode, values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      if (mode === "login") {
        await authService.login({
          email: values.email,
          password: values.password,
        });
      } else {
        await authService.register({
          name: values.name,
          email: values.email,
          password: values.password,
        });
      }
      router.push("/");
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const invalid = (key: keyof FieldErrors) =>
    errors[key] ? { "aria-invalid": true, "aria-describedby": `${id(key)}-error` } : {};

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {mode === "register" && (
        <Field id={id("name")} label="Full name" error={errors.name}>
          <Input
            id={id("name")}
            autoComplete="name"
            value={values.name}
            onChange={update("name")}
            {...invalid("name")}
          />
        </Field>
      )}

      <Field id={id("email")} label="Email" error={errors.email}>
        <Input
          id={id("email")}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={update("email")}
          {...invalid("email")}
        />
      </Field>

      <Field id={id("password")} label="Password" error={errors.password}>
        <div className="relative">
          <Input
            id={id("password")}
            type={showPassword ? "text" : "password"}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            className="pr-11"
            value={values.password}
            onChange={update("password")}
            {...invalid("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </Field>

      {mode === "register" && (
        <Field id={id("confirm")} label="Confirm password" error={errors.confirm}>
          <Input
            id={id("confirm")}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={values.confirm}
            onChange={update("confirm")}
            {...invalid("confirm")}
          />
        </Field>
      )}

      {formError && (
        <p className="text-sm text-red-600" role="alert">
          {formError}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting && <Loader2 className="animate-spin" />}
        {text.submit}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {text.switchText}{" "}
        <Link
          href={text.switchHref}
          className="font-medium text-foreground underline underline-offset-4"
        >
          {text.switchLabel}
        </Link>
      </p>
    </form>
  );
}
