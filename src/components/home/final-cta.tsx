import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { KeyboardImage } from "@/components/keyboard/keyboard-image";
import { Button } from "@/components/ui/button";
import type { Colorway, Product } from "@/types";

interface FinalCtaProps {
  product: Product;
  colorway: Colorway;
}

export function FinalCta({ product, colorway }: FinalCtaProps) {
  return (
    <section
      aria-labelledby="cta-heading"
      className="mt-28 bg-ink text-background sm:mt-40"
    >
      <div className="container grid items-center gap-10 py-16 md:grid-cols-2 md:py-0">
        <div className="md:py-24">
          <h2
            id="cta-heading"
            className="text-balance text-4xl font-medium leading-[1.08] tracking-tightest sm:text-5xl"
          >
            Your perfect typing companion awaits
          </h2>
          <p className="mt-5 max-w-sm text-sm text-background/60 sm:text-base">
            Order yours today and elevate your workspace.
          </p>
          <Button asChild variant="inverse" size="lg" className="mt-8">
            <Link href={`/shop/${product.slug}`}>
              Buy now <ArrowRight />
            </Link>
          </Button>
        </div>

        <KeyboardImage
          layout={product.layout}
          colorway={colorway}
          title={`${product.name} in ${colorway.name}`}
          className="aspect-[4/3] bg-transparent md:aspect-auto md:h-full md:min-h-[28rem]"
        />
      </div>
    </section>
  );
}
