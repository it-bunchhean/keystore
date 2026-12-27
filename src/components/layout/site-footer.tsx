import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { siteConfig, footerColumns, legalLinks, socialLinks } from "@/data/site-content";

const linkClass = "text-xs text-neutral-600 underline-offset-4 transition-colors hover:text-neutral-950 hover:underline focus-visible:outline-none focus-visible:text-neutral-950 focus-visible:underline sm:text-sm";

export function SiteFooter() {
  const shopColumn = footerColumns.find((column) => column.title === "Shop");
  const supportColumn = footerColumns.find((column) => column.title === "Support");
  const companyColumn = footerColumns.find((column) => column.title === "Company");

  return (
    <footer className="font-inter mt-14 border-t border-neutral-200 bg-white text-neutral-950 sm:mt-20" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">Footer</h2>
      <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-[4%] sm:py-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3 lg:grid-cols-6 lg:gap-8">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Logo size="lg" className="text-xl" />
          </div>
          {shopColumn && <FooterColumn title="Shop" links={shopColumn.links} />}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider">Follow Us</h3>
            <ul className="space-y-3">{socialLinks.map(({ label, href }) => <li key={label}><a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{label}</a></li>)}</ul>
          </div>
          <div className="space-y-7">
            {supportColumn && <FooterColumn title="Customer Service" links={supportColumn.links} />}
            {companyColumn && <FooterColumn title="Company" links={companyColumn.links} />}
          </div>
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider">We Accept</h3>
            <p className={linkClass}>Payment methods are shown at checkout.</p>
          </div>
        </div>
      </div>
      <div className="border-t border-neutral-200">
        <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-4 px-4 py-5 text-[11px] text-neutral-500 sm:px-[4%] md:flex-row">
          <p>© {siteConfig.year} {siteConfig.name}. All rights reserved.</p>
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">{legalLinks.map((item) => <li key={item.label}><Link href={item.href} className="underline-offset-4 hover:text-neutral-950 hover:underline">{item.label}</Link></li>)}</ul>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: readonly { label: string; href: string }[] }) {
  return <div><h3 className="mb-4 text-xs font-bold uppercase tracking-wider">{title}</h3><ul className="space-y-3">{links.map((item) => <li key={item.label}><Link href={item.href} className={linkClass}>{item.label}</Link></li>)}</ul></div>;
}
