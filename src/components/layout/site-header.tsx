"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Menu, Search, ShoppingBag, X, User, ChevronDown } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { UserMenu } from "@/components/account/user-menu";
import { AuthDialog } from "@/components/auth/auth-dialog";
import { type AuthMode } from "@/components/auth/auth-form";
import { Button } from "@/components/ui/button";
import { navLinks } from "@/data/site-content";
import { useCart } from "@/hooks/use-cart";
import type { AccountProfile } from "@/types";

interface SiteHeaderProps {
  user: AccountProfile | null;
}

export function SiteHeader({ user }: SiteHeaderProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const [postAuthRedirect, setPostAuthRedirect] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { itemCount, hydrated } = useCart();

  useEffect(() => {
    const auth = searchParams.get("auth");
    const next = searchParams.get("next");
    if (next && next.startsWith("/") && !next.startsWith("//")) {
      setPostAuthRedirect(next);
    }
    if (auth === "login" || auth === "register") {
      setAuthMode(auth);
      const params = new URLSearchParams(searchParams.toString());
      params.delete("auth");
      params.delete("next");
      const queryString = params.toString();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${queryString ? `?${queryString}` : ""}${window.location.hash}`,
      );
    }
  }, [searchParams]);

  useEffect(() => {
    if (!open && !searchOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, searchOpen]);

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
    const panel = searchRef.current;
    if (!panel) return;
    if (searchOpen) {
      panel.removeAttribute("inert");
      // CHANGED: focus on next frame without scrolling, so it doesn't jump mid-animation
      const id = requestAnimationFrame(() =>
        searchInputRef.current?.focus({ preventScroll: true }),
      );
      return () => cancelAnimationFrame(id);
    } else {
      panel.setAttribute("inert", "");
    }
  }, [searchOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleMenu = () => {
    setOpen((value) => !value);
    setSearchOpen(false);
  };

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <>
      <div className="font-inter bg-neutral-950 px-3 py-2 text-center hover:underline text-[10px] font-medium uppercase tracking-wide text-white sm:text-xs">
        Thoughtfully built keyboards for everyday typing
      </div>
      <header
        className={`font-inter sticky top-0 z-40 border-b bg-background transition-colors duration-300 ${scrolled ? "border-border" : "border-transparent"}`}
      >
        <div className="mx-auto grid h-14 w-full max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-4 sm:h-[68px] sm:px-[4%]">
          <div className="flex items-center">
            <Button
              variant="default"
              size="icon"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={toggleMenu}
              className="size-11 lg:hidden"
            >
              {/* CHANGED: both icons stacked, crossfade + rotate instead of instant swap */}
              <span className="relative block size-5" aria-hidden="true">
                <Menu
                  className={`absolute inset-0 size-5 transition-all duration-300 ease-out motion-reduce:transition-none ${open ? "-rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
                />
                <X
                  className={`absolute inset-0 size-5 transition-all duration-300 ease-out motion-reduce:transition-none ${open ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-75 opacity-0"}`}
                />
              </span>
            </Button>
            <nav aria-label="Keyboard categories" className="hidden lg:block">
              <ul className="flex items-center gap-4 text-[13px] font-bold uppercase">
                <li><Link href="/shop" className="transition-colors hover:underline">Keyboards</Link></li>
                <li><Link href="/shop" className="text-neutral-600 transition-colors hover:underline">Accessories</Link></li>
              </ul>
            </nav>
          </div>

          <Logo className="text-base sm:text-xl" />

          <div className="flex items-center justify-end gap-2">
            <form role="search" onSubmit={submitSearch} className="mr-1 hidden h-9 items-center gap-2 bg-neutral-100 rounded-sm px-3 sm:flex">
              <Search className="size-4 shrink-0" aria-hidden="true" />
              <input aria-label="Search products" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" className="w-28 bg-transparent text-[13px] outline-none placeholder:text-neutral-600" />
            </form>

            <Button asChild variant="default" size="icon" className="relative size-11">
              <Link
                href="/cart"
                aria-label={`Cart${hydrated && itemCount > 0 ? `, ${itemCount} items` : ""}`}
                className="relative"
              >
                <ShoppingBag className="size-5" />

                {hydrated && itemCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground ring-2 ring-background">
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </Link>
            </Button>
            <div className="hidden text-normal items-center gap-2 sm:flex">
              {user ? (
                <UserMenu user={user} />
              ) : (
                <Button
                  type="button"
                  variant="default"
                  size="icon"
                  aria-label="Account"
                  className="hidden size-11 sm:inline-flex"
                  onClick={() => setAuthMode("register")}
                >
                  <User className="size-5" />
                </Button>
              )}
            </div>
          </div>
        </div>

        <nav aria-label="Shop collections" className="hidden border-t border-neutral-200 lg:block">
          <ul className="mx-auto flex h-10 max-w-[1600px] items-center gap-8 px-[4%] text-muted-foreground text-[14px]">
            <li>
              <Link href="/#new" className="group flex items-center gap-1">
                <span className="hover:underline">New In</span>
                <ChevronDown className="size-3.5" aria-hidden="true" />
              </Link>
            </li>
            <li>
              <Link href="/#categories" className="group flex items-center gap-1">
                <span className="hover:underline">Layouts</span>
                <ChevronDown className="size-3.5" aria-hidden="true" />
              </Link>
            </li>
            <li>
              <Link href="/#categories" className="group flex items-center gap-1">
                <span className="hover:underline">Accessories</span>
                <ChevronDown className="size-3.5" aria-hidden="true" />
              </Link>
            </li>
            <li>
              <Link href="/#more" className="group flex items-center gap-1">
                <span className="hover:underline">Collections</span>
                <ChevronDown className="size-3.5" aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </nav>

        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${searchOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
        >
          <div
            id="site-search"
            ref={searchRef}
            aria-hidden={!searchOpen}
            className="min-h-0 overflow-hidden bg-background"
          >
            <div className="border-t border-border">
              <form
                role="search"
                onSubmit={submitSearch}
                className={`container flex items-center gap-3 py-3 transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${searchOpen ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"}`}
              >
                <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search keyboards, switches, keycaps…"
                  aria-label="Search products"
                  className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                <Button type="submit" disabled={!query.trim()}>
                  Search
                </Button>
              </form>
            </div>
          </div>
        </div>

        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
        >
          {/* CHANGED: same border + fade treatment as search panel */}
          <nav
            id="site-menu"
            ref={navRef}
            aria-label="Primary"
            aria-hidden={!open}
            className="min-h-0 overflow-hidden bg-background"
          >
            <div className="border-t border-border">
              <ul
                className={`container flex flex-col py-1 transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none sm:flex-row sm:gap-8 ${open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"}`}
              >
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
                <li className="sm:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setSearchOpen(true);
                    }}
                    className="block py-2 text-sm text-muted-foreground hover:text-foreground"
                  >
                    Search
                  </button>
                </li>
                <li className="flex gap-5 py-2 sm:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setAuthMode("login");
                    }}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground hover:underline underline-offset-4"
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setAuthMode("register");
                    }}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground hover:underline underline-offset-4"
                  >
                    Register
                  </button>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        {authMode && (
          <AuthDialog
            mode={authMode}
            onModeChange={setAuthMode}
            onClose={() => setAuthMode(null)}
            onSuccess={() => {
              setAuthMode(null);
              const destination = postAuthRedirect;
              setPostAuthRedirect(null);
              if (destination) router.push(destination);
              router.refresh();
            }}
          />
        )}
      </header>
    </>
  );
}
