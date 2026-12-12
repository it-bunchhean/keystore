import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a KeyStore account to save your cart and track orders.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      description="Save your cart, track orders, and get early access to new releases."
    >
      <AuthForm mode="register" />
    </AuthShell>
  );
}
