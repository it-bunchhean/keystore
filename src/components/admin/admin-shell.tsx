"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminLogin } from "@/components/admin/admin-login";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { useAdminSession } from "@/components/admin/admin-session";
import { getInitials } from "@/lib/admin";

export function AdminShell({ children }: { children: ReactNode }) {
  const { user } = useAdminSession();
  const pathname = usePathname();
  const [navigationOpen, setNavigationOpen] = useState(false);

  useEffect(() => {
    setNavigationOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!navigationOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavigationOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigationOpen]);

  useEffect(() => {
    if (!navigationOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [navigationOpen]);

  if (!user) {
    return (
      <main
        id="main"
        className="[&_input]:rounded-sm [&_select]:rounded-sm [&_textarea]:rounded-sm"
      >
        <AdminLogin />
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background lg:flex [&_input]:rounded-sm [&_select]:rounded-sm [&_textarea]:rounded-sm">
      <AdminSidebar
        open={navigationOpen}
        onClose={() => setNavigationOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-background">
          <div className="flex h-16 items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
            <div className="flex min-w-0 items-center gap-2">
              <Button
                type="button"
                variant="default"
                size="icon"
                className="lg:hidden"
                aria-label="Open admin navigation"
                aria-expanded={navigationOpen}
                onClick={() => setNavigationOpen(true)}
              >
                <Menu />
              </Button>
              <p className="truncate text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Store administration
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
              >
                View storefront
                <span className="sr-only"> (opens in a new tab)</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
              <div className="flex items-center gap-2 border-l border-border pl-3">
                <span className="flex size-8 items-center justify-center bg-foreground text-base rounded-sm font-medium text-background">
                  {getInitials(user.name)}
                </span>
                <span className="hidden text-sm font-medium sm:block">
                  {user.name}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main id="main" className="flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="mx-auto w-full max-w-[90rem]">{children}</div>
        </main>
      </div>
    </div>
  );
}
