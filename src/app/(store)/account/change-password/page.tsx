import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/account/change-password-form";

export const metadata: Metadata = {
  title: "Change Password",
  description: "Update your KeyStore account password.",
};

export default function ChangePasswordPage() {
  return (
    <section
      aria-labelledby="change-password-heading"
      className="mx-auto w-full max-w-[710px]"
    >
      <h1
        id="change-password-heading"
        className="mb-8 text-center text-2xl font-bold tracking-tight text-foreground sm:text-[28px]"
      >
        Change Password
      </h1>
      <ChangePasswordForm />
    </section>
  );
}
