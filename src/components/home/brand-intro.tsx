import Link from "next/link";
import {
  ArrowUpRight,
  BatteryFull,
  Bluetooth,
  Keyboard,
  Layers,
} from "lucide-react";
import { SectionHeading } from "@/components/layout/section-heading";
import { features } from "@/data/site-content";
import type { FeatureItem } from "@/types";

const icons: Record<FeatureItem["icon"], typeof Keyboard> = {
  switch: Keyboard,
  battery: BatteryFull,
  connect: Bluetooth,
  build: Layers,
};

export function BrandIntro() {
  return (
    <section
      aria-labelledby="brand-heading"
      className="container pt-28 sm:pt-40"
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div id="brand-heading">
            <SectionHeading
              align="left"
              eyebrow="01 — The craft"
              title="Designed for comfort. Built for performance."
              description="Every KeyStore keyboard is crafted with precision and restraint. Minimal, powerful, and perfectly balanced in every detail, from the first keystroke to the thousandth."
            />
          </div>
          <Link
            href="/shop"
            className="group mt-8 inline-flex items-center gap-1.5 text-sm underline-offset-4 transition-colors hover:text-muted-foreground hover:underline"
          >
            Explore the collection
            <ArrowUpRight className="size-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <ul className="border-b border-border lg:col-span-6 lg:col-start-7">
          {features.map((feature, index) => {
            const Icon = icons[feature.icon];
            return (
              <li key={feature.id} className="group border-t border-border">
                <div className="grid grid-cols-[2rem_1fr_auto] items-start gap-4 py-7 sm:grid-cols-[2.5rem_1fr_auto] sm:gap-5">
                  <span className="pt-1 text-[11px] font-medium tabular-nums tracking-[0.08em] text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-sm font-medium">{feature.title}</h3>
                    <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                  <Icon
                    className="mt-0.5 size-4 text-muted-foreground transition-colors duration-300 group-hover:text-foreground"
                    aria-hidden="true"
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
