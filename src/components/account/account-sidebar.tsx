"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Lock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/use-logout";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types";

interface AccountSidebarProps {
  user: SessionUser;
}

interface NavItem {
  href: string;
  label: string;
  icon: typeof User;
}

const myAccountItems: NavItem[] = [
  { href: "/account/personal-details", label: "Personal Details", icon: User },
];

const settingsItems: NavItem[] = [
  { href: "/account/change-password", label: "Change Password", icon: Lock },
  { href: "/account/notifications", label: "Notification", icon: Bell },
];

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <li>
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          active && "bg-muted font-semibold text-foreground",
        )}
      >
        <Icon
          className={cn(
            "size-4 shrink-0",
            active ? "text-foreground" : "text-muted-foreground",
          )}
          aria-hidden="true"
        />
        {item.label}
      </Link>
    </li>
  );
}

export function AccountSidebar({ user }: AccountSidebarProps) {
  const pathname = usePathname();
  const { logout, pending } = useLogout();
  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
    user.email;

  return (
    <aside className="w-full shrink-0 lg:w-[320px]" aria-label="Account navigation">
      <div className="rounded-none border border-border bg-background p-4 shadow-soft">
        <div className="px-1 pt-1">
          <p className="truncate text-base font-bold text-foreground">{fullName}</p>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            {user.phone || user.email}
          </p>
        </div>

        <div className="my-4 h-px bg-border" role="presentation" />

        <nav aria-label="Account sections" className="space-y-5">
          <div>
            <h2 className="px-3 pb-1.5 text-sm font-semibold text-foreground">
              My Account
            </h2>
            <ul className="space-y-1">
              {myAccountItems.map((item) => (
                <SidebarLink
                  key={item.href}
                  item={item}
                  active={pathname === item.href}
                />
              ))}
            </ul>
          </div>

          <div>
            <h2 className="px-3 pb-1.5 text-sm font-semibold text-foreground">
              Settings
            </h2>
            <ul className="space-y-1">
              {settingsItems.map((item) => (
                <SidebarLink
                  key={item.href}
                  item={item}
                  active={pathname === item.href}
                />
              ))}
            </ul>
          </div>
        </nav>

        <Button
          type="button"
          variant="solid"
          disabled={pending}
          onClick={() => {
            void logout();
          }}
          className="mt-6 h-10 w-full rounded-none bg-primary px-5 text-primary-foreground hover:bg-primary/90 hover:no-underline active:scale-[0.99]"
        >
          {pending ? "Logging out…" : "Logout"}
        </Button>
      </div>
    </aside>
  );
}
