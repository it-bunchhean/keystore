import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import {
  siteConfig,
  footerColumns,
  legalLinks,
  socialLinks,
} from "@/data/site-content";

const linkClass =
  "group inline-flex min-h-9 items-center text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:text-foreground focus-visible:underline";

export function SiteFooter() {
  const shopColumn = footerColumns.find((column) => column.title === "Shop");
  const supportColumn = footerColumns.find((column) => column.title === "Support");

  return (
    <footer
      className="mt-16 bg-background font-sans text-foreground sm:mt-24"
      aria-labelledby="footer-heading"
    >
      <h2 id="footer-heading" className="sr-only">Footer</h2>

      <div className="mx-auto max-w-[1600px] px-4 py-12 sm:px-[4%] sm:py-16 lg:py-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[minmax(240px,1.7fr)_repeat(3,minmax(150px,1fr))] lg:gap-10">
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo
              size="lg"
              className="text-xl text-foreground"
            />
            <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-muted-foreground">
              {siteConfig.tagline}
            </p>
            <div className="mt-8">
              <h3 className="mb-3 text-[14px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Payment methods
              </h3>
              <p className="text-sm text-foreground">Visa · Mastercard · PayPal · Apple Pay</p>
            </div>
          </div>

          {shopColumn && (
            <FooterColumn title="Shop" links={shopColumn.links} />
          )}
          {supportColumn && (
            <FooterColumn title="Customer care" links={supportColumn.links} />
          )}
          <nav aria-label="Social media">
            <h3 className="mb-4 text-[14px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Social media
            </h3>
            <ul className="space-y-1">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <Link
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${linkClass} w-full gap-2`}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-5 px-4 py-6 text-[14px] text-muted-foreground sm:px-[4%] md:flex-row md:items-center md:justify-between">
          <p>© {siteConfig.year} {siteConfig.name}. All rights reserved.</p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {legalLinks.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-9 items-center underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:text-foreground focus-visible:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: readonly { label: string; href: string }[] }) {
  return (
    <nav aria-label={title}>
      <h3 className="mb-4 text-[14px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
        {title}
      </h3>
      <ul className="space-y-1">
        {links.map((item) => (
          <li key={item.label}>
            <Link href={item.href} className={linkClass}>
              <span>{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
