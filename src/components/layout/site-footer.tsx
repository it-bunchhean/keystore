import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { siteConfig, footerColumns, legalLinks, socialLinks } from "@/data/site-content";
import { NewsletterForm } from "@/components/layout/newsletter-form";

const linkClass =
  "text-sm text-foreground/60 hover:underline underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:text-foreground focus-visible:underline underline-offset-4";

export function SiteFooter() {
  return (
    <footer className="text-foreground" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>

      <div className="container py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Brand + newsletter */}
          <div className="space-y-6 lg:col-span-5">
            <Logo size="lg" />
            <p className="max-w-sm text-sm leading-relaxed text-foreground/60">
              {siteConfig.tagline}
            </p>

            <div className="max-w-sm space-y-3 pt-2">
              <p className="text-sm font-semibold">Join our newsletter</p>
              <p className="text-xs text-foreground/50">
                New releases, restocks and exclusive offers. No spam.
              </p>
              <NewsletterForm />
            </div>
          </div>

          {/* Link columns */}
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7 lg:pl-12"
          >
            {footerColumns.map((column) => (
              <div key={column.title}>
                <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider">
                  {column.title}
                </h3>
                <ul className="space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className={linkClass}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container flex flex-col items-center justify-between gap-5 py-6 text-xs text-foreground/50 md:flex-row">
          <p>
            © {siteConfig.year} {siteConfig.name}. All rights reserved.
          </p>

          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {legalLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-foreground focus-visible:outline-none focus-visible:text-white focus-visible:underline underline-offset-4"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <ul className="flex items-center gap-4">
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-9 items-center justify-center text-foreground/60 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Icon className="size-4" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
