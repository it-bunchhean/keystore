"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  ClipboardList,
  Keyboard,
  LayoutDashboard,
  LogOut,
  Store,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { useAdminSession } from "@/components/admin/admin-session";
import { getInitials } from "@/lib/admin";
import { cn } from "@/lib/utils";

interface NavigationItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
}

const navigation: NavigationItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/products", label: "Products", icon: Keyboard },
  { href: "/admin/customers", label: "Customers", icon: Users },
];

function SidebarContent({
  onNavigate,
  showClose = false,
}: {
  onNavigate?: () => void;
  showClose?: boolean;
}) {
  const pathname = usePathname();
  const { user, signOut } = useAdminSession();

  const handleSignOut = () => {
    onNavigate?.();
    signOut();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-5">
        <Logo href="/admin" />
        {showClose && (
          <Button
            type="button"
            variant="default"
            size="icon"
            aria-label="Close admin navigation"
            onClick={onNavigate}
            autoFocus
          >
            <X />
          </Button>
        )}
      </div>

      <p className="px-5 pt-5 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
        Store administration
      </p>

      <nav aria-label="Admin" className="mt-3 flex-1 overflow-y-auto rounded-sm px-3 pb-4">
        <ul className="space-y-1">
          {navigation.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-3 px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-surface text-foreground rounded-sm"
                      : "text-muted-foreground hover:bg-surface rounded-sm hover:text-foreground",
                  )}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 bg-foreground"
                    />
                  )}
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-border p-4">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          onClick={onNavigate}
          className="flex items-center gap-2 px-2 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Store className="size-4" aria-hidden="true" />
          View storefront
          <span className="sr-only"> (opens in a new tab)</span>
          <ArrowUpRight className="ml-auto size-3.5" aria-hidden="true" />
        </Link>

        <div className="mt-2 flex items-center gap-3 border-t border-border px-2 pt-4">
          <span className="flex size-9 shrink-0 items-center justify-center bg-foreground rounded-sm text-base font-medium text-background">
            {getInitials(user?.name ?? "Admin")}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user?.name ?? "Admin"}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user?.email ?? ""}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3 w-full justify-start rounded-sm"
          onClick={handleSignOut}
        >
          <LogOut aria-hidden="true" />
          Sign out
        </Button>
      </div>
    </div>
  );
}

export function AdminSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    panel.addEventListener("keydown", onKeyDown);
    return () => panel.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border bg-background lg:flex lg:flex-col">
        <SidebarContent />
      </aside>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
          className="fixed inset-0 z-50 lg:hidden"
        >
          <button
            type="button"
            aria-label="Close admin navigation"
            onClick={onClose}
            className="absolute inset-0 bg-ink/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background"
          />
          <aside
            ref={panelRef}
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-border bg-background shadow-lift"
          >
            <SidebarContent showClose onNavigate={onClose} />
          </aside>
        </div>
      )}
    </>
  );
}
