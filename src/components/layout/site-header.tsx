"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { navLinks } from "@/data/site-content";
import { useCart } from "@/hooks/use-cart";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { itemCount, hydrated } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-background/95 backdrop-blur-none">
      <div className="container grid h-16 grid-cols-[1fr_auto_1fr] items-center">
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            className="bg-surface"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>

        <Logo />

        <div className="flex items-center justify-end gap-2">
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="relative"
          >
            <Link
              href="/cart"
              aria-label={`Cart${hydrated && itemCount > 0 ? `, ${itemCount} items` : ""}`}
            >
              <ShoppingBag />
              {hydrated && itemCount > 0 && (
                <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-foreground text-[10px] font-medium text-background">
                  {itemCount}
                </span>
              )}
            </Link>
          </Button>
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/login">Login / Register</Link>
          </Button>
        </div>
      </div>

      {open && (
        <nav
          id="site-menu"
          aria-label="Primary"
          className="border-t border-border bg-background"
        >
          <ul className="container flex flex-col py-4 sm:flex-row sm:gap-8">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="sm:hidden">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="block py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Login / Register
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
