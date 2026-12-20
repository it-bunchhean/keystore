import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { NotificationForm } from "@/components/account/notification-form";
import { getNotificationPreferencesForCurrentUser } from "@/lib/api/account-server";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Choose how KeyStore contacts you about discounts and orders.",
};

export default async function NotificationsPage() {
  const preferences = await getNotificationPreferencesForCurrentUser();
  if (!preferences) redirect("/?auth=login");

  return (
    <section
      aria-labelledby="notifications-heading"
      className="mx-auto w-full max-w-[710px]"
    >
      <h1
        id="notifications-heading"
        className="mb-8 text-center text-2xl font-bold tracking-tight text-foreground sm:text-[28px]"
      >
        Notifications
      </h1>
      <NotificationForm initialPreferences={preferences} />
    </section>
  );
}
