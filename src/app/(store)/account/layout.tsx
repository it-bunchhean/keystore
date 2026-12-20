import { redirect } from "next/navigation";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { getCurrentUser } from "@/lib/auth/session";

export default async function AccountLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  if (!user) redirect("/?auth=login");

  return (
    <div className="bg-surface/60">
      <div className="container pb-24 pt-8 sm:pt-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
          <AccountSidebar
            user={{
              id: user.id,
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
              phone: user.phone,
            }}
          />
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
