import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { footerLinks, siteConfig } from "@/data/site-content";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="container flex flex-col items-center gap-6 py-16 text-center">
        <Logo size="lg" />
        <p className="max-w-md text-balance text-lg text-muted-foreground">
          {siteConfig.tagline}
        </p>
      </div>
      <div className="container flex flex-col items-center justify-between gap-3 pb-8 text-xs text-muted-foreground sm:flex-row">
        <p>
          © {siteConfig.year} {siteConfig.name}. All rights reserved.
        </p>
        <ul className="flex items-center gap-5">
          {footerLinks.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                className="transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
