"use client";

import { useId } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calendar, ChevronDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/account/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { accountApi } from "@/lib/api/account";
import { ApiRequestError } from "@/lib/api/errors";
import {
  profileFormSchema,
  type ProfileFormValues,
} from "@/lib/validation/account";
import type { AccountProfile } from "@/types";

interface ProfileFormProps {
  profile: AccountProfile;
}

const PROFILE_FIELDS: (keyof ProfileFormValues)[] = [
  "gender",
  "firstName",
  "lastName",
  "email",
  "dateOfBirth",
];

function toFormValues(profile: AccountProfile): ProfileFormValues {
  return {
    gender: profile.gender ?? "",
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
    dateOfBirth: profile.dateOfBirth ?? "",
  };
}

function localPhoneNumber(phone: string): string {
  const trimmed = phone.trim();
  if (!trimmed) return "";
  return trimmed.replace(/^\+?855[\s-]*/, "").trim() || trimmed;
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const router = useRouter();
  const baseId = useId();
  const fieldId = (name: string) => `${baseId}-${name}`;

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: toFormValues(profile),
  });

  async function onSubmit(values: ProfileFormValues) {
    try {
      const saved = await accountApi.updateProfile({
        firstName: values.firstName,
        lastName: values.lastName,
        gender: values.gender === "" ? null : values.gender,
        email: values.email,
        dateOfBirth: values.dateOfBirth === "" ? null : values.dateOfBirth,
      });
      reset(toFormValues(saved));
      toast.success("Personal details saved.");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.fieldErrors) {
          for (const [field, message] of Object.entries(error.fieldErrors)) {
            if (PROFILE_FIELDS.includes(field as keyof ProfileFormValues)) {
              setError(field as keyof ProfileFormValues, {
                type: "server",
                message,
              });
            }
          }
        }
        toast.error(error.message);
      } else {
        toast.error("Couldn't save your personal details. Please try again.");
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
      <div className="space-y-2">
        <span
          id={fieldId("gender-label")}
          className="block text-sm font-normal text-muted-foreground"
        >
          Gender
        </span>
        <Controller
          control={control}
          name="gender"
          render={({ field }) => (
            <RadioGroup
              value={field.value}
              onValueChange={field.onChange}
              aria-labelledby={fieldId("gender-label")}
              className="flex h-[38px] items-center gap-8"
            >
              {(["MALE", "FEMALE"] as const).map((value) => (
                <div key={value} className="flex items-center gap-2">
                  <RadioGroupItem
                    value={value}
                    id={fieldId(`gender-${value}`)}
                    className="size-[18px] border-muted-foreground/60 data-[state=checked]:border-primary"
                  />
                  <Label
                    htmlFor={fieldId(`gender-${value}`)}
                    className="cursor-pointer text-sm font-normal text-foreground"
                  >
                    {value === "MALE" ? "Male" : "Female"}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          )}
        />
        {errors.gender && (
          <p
            id={fieldId("gender-error")}
            role="alert"
            className="text-xs text-red-600 dark:text-red-400"
          >
            {errors.gender.message}
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id={fieldId("firstName")}
          label="First Name"
          error={errors.firstName?.message}
        >
          <Input
            id={fieldId("firstName")}
            type="text"
            autoComplete="given-name"
            className="h-[38px] rounded-md"
            aria-invalid={errors.firstName ? true : undefined}
            aria-describedby={
              errors.firstName ? fieldId("firstName-error") : undefined
            }
            {...register("firstName")}
          />
        </FormField>
        <FormField
          id={fieldId("lastName")}
          label="Last Name"
          error={errors.lastName?.message}
        >
          <Input
            id={fieldId("lastName")}
            type="text"
            autoComplete="family-name"
            className="h-[38px] rounded-md"
            aria-invalid={errors.lastName ? true : undefined}
            aria-describedby={
              errors.lastName ? fieldId("lastName-error") : undefined
            }
            {...register("lastName")}
          />
        </FormField>
      </div>

      <FormField
        id={fieldId("email")}
        label="Email"
        error={errors.email?.message}
      >
        <Input
          id={fieldId("email")}
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          className="h-[38px] rounded-md"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? fieldId("email-error") : undefined}
          {...register("email")}
        />
      </FormField>

      <FormField id={fieldId("phone")} label="Mobile phone">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled
            aria-label="Country code: Cambodia +855"
            className="flex h-[38px] shrink-0 cursor-default items-center gap-1.5 rounded-md border border-input bg-background px-3 text-sm text-foreground disabled:opacity-100"
          >
            <span aria-hidden="true" className="text-base leading-none">
              🇰🇭
            </span>
            <span>+855</span>
            <ChevronDown
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          </button>
          <Input
            id={fieldId("phone")}
            type="tel"
            readOnly
            aria-readonly="true"
            value={localPhoneNumber(profile.phone)}
            placeholder="Not provided"
            className="h-[38px] flex-1 cursor-default rounded-md bg-muted/40 text-muted-foreground focus-visible:border-input"
          />
        </div>
      </FormField>

      <FormField
        id={fieldId("dateOfBirth")}
        label="Date of Birth"
        error={errors.dateOfBirth?.message}
      >
        <div className="relative">
          <Input
            id={fieldId("dateOfBirth")}
            type="date"
            lang="en-GB"
            autoComplete="bday"
            className="h-[38px] rounded-md pr-10 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-10 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
            aria-invalid={errors.dateOfBirth ? true : undefined}
            aria-describedby={
              errors.dateOfBirth ? fieldId("dateOfBirth-error") : undefined
            }
            {...register("dateOfBirth")}
          />
          <Calendar
            className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
      </FormField>

      <Button
        type="submit"
        variant="solid"
        size="lg"
        disabled={isSubmitting}
        className="mt-2 h-11 w-full rounded-md bg-primary text-primary-foreground hover:bg-primary/90 hover:no-underline active:scale-[0.99]"
      >
        {isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
        {isSubmitting ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}
