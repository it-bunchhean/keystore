import Link from "next/link";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/data/site-content";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-5", className)}
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="9" height="9" rx="2.5" />
      <rect x="13" y="2" width="9" height="9" rx="2.5" opacity="0.45" />
      <rect x="2" y="13" width="9" height="9" rx="2.5" opacity="0.45" />
      <rect x="13" y="13" width="9" height="9" rx="2.5" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  size?: "sm" | "lg";
  /** Defaults to the storefront home. Admin uses `/admin`. */
  href?: string;
}

export function Logo({ className, size = "sm", href = "/" }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label={
        href === "/admin"
          ? `${siteConfig.name} admin home`
          : `${siteConfig.name} home`
      }
      className={cn(
        "inline-flex items-center gap-2 font-semibold uppercase tracking-[0.12em]",
        size === "sm" ? "text-[13px]" : "text-2xl",
        className,
      )}
    >
      <LogoMark className={size === "sm" ? "size-5" : "size-8"} />
      {siteConfig.name}
    </Link>
  );
}
