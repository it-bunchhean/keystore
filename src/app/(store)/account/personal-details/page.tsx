import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/account/profile-form";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Personal Details",
  description: "Manage your KeyStore account details.",
};

export default async function PersonalDetailsPage() {
  const profile = await getCurrentUser();
  if (!profile) redirect("/?auth=login");

  return (
    <section
      aria-labelledby="personal-details-heading"
      className="mx-auto w-full max-w-[710px]"
    >
      <h1
        id="personal-details-heading"
        className="mb-8 text-center text-2xl font-bold tracking-tight text-foreground sm:text-[28px]"
      >
        Personal Details
      </h1>
      <ProfileForm profile={profile} />
    </section>
  );
}
