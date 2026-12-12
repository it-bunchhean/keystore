"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { AuthDialog } from "@/components/auth/auth-dialog";
import { type AuthMode } from "@/components/auth/auth-form";
import { Button } from "@/components/ui/button";
import { navLinks } from "@/data/site-content";
import { useCart } from "@/hooks/use-cart";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const { itemCount, hydrated } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    if (open) {
      nav.removeAttribute("inert");
    } else {
      nav.setAttribute("inert", "");
    }
  }, [open]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-background transition-colors duration-200 ${scrolled ? "border-border" : "border-transparent"}`}
    >
      <div className="container grid h-16 grid-cols-[1fr_auto_1fr] items-center">
        <div className="flex items-center">
          <Button
            variant="default"
            size="icon"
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
          <Button asChild variant="default" size="icon" className="relative">
            <Link
              href="/cart"
              aria-label={`Cart${hydrated && itemCount > 0 ? `, ${itemCount} items` : ""}`}
            >
              <ShoppingBag />
              {hydrated && itemCount > 0 && (
                <span className="absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {itemCount}
                </span>
              )}
            </Link>
          </Button>
          <div className="hidden text-normal items-center gap-3 sm:flex">
            <Button type="button" variant="default" onClick={() => setAuthMode("register")}>
              Register
            </Button>
          </div>
        </div>
      </div>

      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <nav
          id="site-menu"
          ref={navRef}
          aria-label="Primary"
          aria-hidden={!open}
          className={`min-h-0 overflow-hidden border-t-[1px] bg-background duration-300 ${open ? "border-border" : "border-transparent"}`}
        >
          <ul className="container flex flex-col py-1 sm:flex-row sm:gap-8">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block py-2 text-sm text-muted-foreground hover:underline underline-offset-4 transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="flex gap-5 py-2 sm:hidden">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setAuthMode("login");
                }}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setAuthMode("register");
                }}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Register
              </button>
            </li>
          </ul>
        </nav>
      </div>
      {authMode && (
        <AuthDialog
          mode={authMode}
          onModeChange={setAuthMode}
          onClose={() => setAuthMode(null)}
        />
      )}
    </header>
  );
}
