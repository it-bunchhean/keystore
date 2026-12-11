import { BatteryFull, Bluetooth, Keyboard, Layers } from "lucide-react";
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
      <div id="brand-heading">
        <SectionHeading
          title="Designed for Comfort, Built for Performance."
          description="Every KeyStore keyboard is crafted with precision and restraint. Minimal, powerful, and perfectly balanced in every detail, from the first keystroke to the thousandth."
        />
      </div>

      <ul className="scrollbar-none mt-14 flex snap-x gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible">
        {features.map((feature) => {
          const Icon = icons[feature.icon];
          return (
            <li
              key={feature.id}
              className="group flex min-h-56 w-[17rem] shrink-0 snap-start flex-col justify-between rounded-xl border border-border bg-background p-6 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift lg:w-auto"
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-surface">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-medium">{feature.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
