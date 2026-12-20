"use client";

import Link from "next/link";
import { Bell, Lock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/use-logout";
import { cn } from "@/lib/utils";
import type { AccountProfile } from "@/types";

interface UserMenuProps {
  user: AccountProfile;
}

const itemClass =
  "cursor-pointer gap-2.5 rounded-md px-2.5 py-2 text-sm font-normal text-muted-foreground transition-colors focus:bg-muted focus:text-foreground [&_svg]:size-4";

const sectionLabelClass =
  "px-2.5 pb-1 pt-0.5 text-[13px] font-semibold tracking-tight text-foreground";

export function UserMenu({ user }: UserMenuProps) {
  const { logout, pending } = useLogout();
  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
    user.email;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="default"
          size="icon"
          aria-label={`Account menu for ${fullName}`}
        >
          <User className="size-5" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        collisionPadding={12}
        className="w-[260px] rounded-lg border-border bg-popover p-2 text-foreground shadow-lift"
      >
        <div className="px-2.5 py-1.5">
          <p className="truncate text-sm font-bold text-foreground">{fullName}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {user.phone || user.email}
          </p>
        </div>

        <DropdownMenuSeparator className="my-2 bg-border" />

        <DropdownMenuLabel className={sectionLabelClass}>My Account</DropdownMenuLabel>
        <DropdownMenuItem asChild className={itemClass}>
          <Link href="/account/personal-details">
            <User aria-hidden="true" />
            Personal Details
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-2 bg-border" />

        <DropdownMenuLabel className={sectionLabelClass}>Settings</DropdownMenuLabel>
        <DropdownMenuItem asChild className={itemClass}>
          <Link href="/account/change-password">
            <Lock aria-hidden="true" />
            Change Password
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={itemClass}>
          <Link href="/account/notifications">
            <Bell aria-hidden="true" />
            Notification
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-2 bg-border" />

        <DropdownMenuItem
          disabled={pending}
          onSelect={() => {
            void logout();
          }}
          className={cn(itemClass, "focus:bg-muted focus:text-foreground")}
        >
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
