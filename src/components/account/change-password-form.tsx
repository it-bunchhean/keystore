"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/account/form-field";
import { PasswordInput } from "@/components/account/password-input";
import { Button } from "@/components/ui/button";
import { accountApi } from "@/lib/api/account";
import { ApiRequestError } from "@/lib/api/errors";
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "@/lib/validation/account";

const PASSWORD_FIELDS: (keyof ChangePasswordFormValues)[] = [
  "currentPassword",
  "newPassword",
  "confirmPassword",
];

export function ChangePasswordForm() {
  const baseId = useId();
  const fieldId = (name: string) => `${baseId}-${name}`;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: ChangePasswordFormValues) {
    try {
      await accountApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      reset();
      toast.success("Password changed.");
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.fieldErrors) {
          for (const [field, message] of Object.entries(error.fieldErrors)) {
            if (PASSWORD_FIELDS.includes(field as keyof ChangePasswordFormValues)) {
              setError(field as keyof ChangePasswordFormValues, {
                type: "server",
                message,
              });
            }
          }
        }
        toast.error(error.message);
      } else {
        toast.error("Couldn't change your password. Please try again.");
      }
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-busy={isSubmitting}
      className="space-y-5"
    >
      <FormField
        id={fieldId("currentPassword")}
        label="Current password"
        error={errors.currentPassword?.message}
      >
        <PasswordInput
          id={fieldId("currentPassword")}
          autoComplete="current-password"
          aria-invalid={errors.currentPassword ? true : undefined}
          aria-describedby={
            errors.currentPassword
              ? fieldId("currentPassword-error")
              : undefined
          }
          {...register("currentPassword")}
        />
      </FormField>

      <FormField
        id={fieldId("newPassword")}
        label="New password"
        error={errors.newPassword?.message}
      >
        <PasswordInput
          id={fieldId("newPassword")}
          autoComplete="new-password"
          aria-invalid={errors.newPassword ? true : undefined}
          aria-describedby={
            errors.newPassword ? fieldId("newPassword-error") : undefined
          }
          {...register("newPassword")}
        />
      </FormField>

      <FormField
        id={fieldId("confirmPassword")}
        label="Confirm password"
        error={errors.confirmPassword?.message}
      >
        <PasswordInput
          id={fieldId("confirmPassword")}
          autoComplete="new-password"
          aria-invalid={errors.confirmPassword ? true : undefined}
          aria-describedby={
            errors.confirmPassword
              ? fieldId("confirmPassword-error")
              : undefined
          }
          {...register("confirmPassword")}
        />
      </FormField>

      <Button
        type="submit"
        variant="solid"
        size="lg"
        disabled={isSubmitting}
        className="mt-2 h-11 w-full rounded-none bg-primary text-primary-foreground hover:bg-primary/90 hover:no-underline active:scale-[0.99]"
      >
        {isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
        {isSubmitting ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}
