import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { KeyboardImage } from "@/components/keyboard/keyboard-image";
import { Button } from "@/components/ui/button";
import { heroLabels } from "@/data/site-content";
import type { Colorway, Product } from "@/types";

interface HeroProps {
  product: Product;
  colorway: Colorway;
}

export function Hero({ product, colorway }: HeroProps) {
  return (
    <section aria-labelledby="hero-heading" className="pt-10 sm:pt-16">
      <div className="container text-center">
        <h1
          id="hero-heading"
          className="text-balance text-5xl font-medium leading-[1.02] tracking-tightest sm:text-6xl lg:text-7xl"
        >
          Experience the Perfect Touch
        </h1>
        <p className="mx-auto mt-5 max-w-md text-balance text-sm text-muted-foreground sm:text-base">
          Redefining typing comfort with precision and design.
        </p>
        <div className="mt-8 flex justify-center">
          <Button asChild size="lg">
            <Link href="/shop">
              Shop keyboards <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>

      <ul className="container mt-12 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
        {heroLabels.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>

      <div className="container mt-4">
        <KeyboardImage
          layout={product.layout}
          colorway={colorway}
          title={`${product.name} mechanical keyboard in ${colorway.name}`}
          className="aspect-[4/3] rounded-xl sm:aspect-[16/8]"
        />
      </div>
    </section>
  );
}
