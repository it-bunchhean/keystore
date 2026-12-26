import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { KeyboardImage } from "@/components/keyboard/keyboard-image";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import type { Colorway, Product } from "@/types";

interface FinalCtaProps {
  product: Product;
  colorway: Colorway;
}

export function FinalCta({ product, colorway }: FinalCtaProps) {
  return (
    <section
      aria-labelledby="cta-heading"
      className="mt-28 bg-bg text-foreground sm:mt-40"
    >
      <div className="container grid gap-14 py-20 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-28">
        <div className="lg:col-span-6">
          <h2
            id="cta-heading"
            className="mt-5 text-balance text-4xl font-medium leading-[1.04] tracking-tightest sm:text-5xl lg:text-6xl"
          >
            Your perfect typing companion awaits.
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-foreground/60 sm:text-base">
            Order yours today and elevate your workspace.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button asChild variant="solid" size="lg">
              <Link href={`/shop/${product.slug}`}>
                Buy {product.name} <ArrowRight />
              </Link>
            </Button>
            <Link
              href="/shop"
              className="group inline-flex items-center gap-1.5 text-sm text-foreground/60 underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              Browse all keyboards
              <ArrowUpRight className="size-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <Link
            href={`/shop/${product.slug}`}
            className="group block overflow-hidden rounded-none border border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
          >
            <KeyboardImage
              layout={product.layout}
              colorway={colorway}
              src={product.images[1] ?? product.images[0]}
              title={`${product.name} in ${colorway.name}`}
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="aspect-[4/3] rounded-sm"
              interactive
            />
          </Link>
          <div className="mt-4 flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.14em] text-background/50">
            <span>
              {product.name} — {colorway.name}
            </span>
            <span className="tabular-nums">{formatPrice(product.price)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
