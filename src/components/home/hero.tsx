import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { KeyboardImage } from "@/components/keyboard/keyboard-image";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import type { Colorway, Product } from "@/types";

interface HeroProps {
  product: Product;
  colorway: Colorway;
}

const specLabels = ["Layout", "Switches", "Battery", "Weight"];

export function Hero({ product, colorway }: HeroProps) {
  const specs = specLabels.flatMap((label) => {
    const spec = product.specs.find((item) => item.label === label);
    return spec ? [spec] : [];
  });

  return (
    <section aria-labelledby="hero-heading" className="pt-24 sm:pt-24">
      <div className="container">
        <div className="flex flex-col gap-4 items-center lg:items-center mb-24">
          <div className="">
            <h1
              id="hero-heading"
              className="mt-5 text-balance text-5xl text-center font-medium leading-[0.98] sm:text-6xl lg:text-[5.25rem]"
            >
              Experience the perfect touch.
            </h1>
          </div>

          <div className="">
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-base">
              Redefining typing comfort with precision and design.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Button asChild variant="solid" size="lg">
                <Link href="/shop">
                  Shop keyboards <ArrowRight />
                </Link>
              </Button>
              <Link
                href={`/shop/${product.slug}`}
                className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                {product.name} — {formatPrice(product.price)}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mt-12 sm:mt-16">
        <figure>
          <Link
            href={`/shop/${product.slug}`}
            className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <KeyboardImage
              layout={product.layout}
              colorway={colorway}
              src={product.images[0]}
              title={`${product.name} in ${colorway.name}`}
              priority
              sizes="(min-width: 1280px) 1232px, 100vw"
              className="aspect-[16/10] rounded-none sm:aspect-[16/9]"
              interactive
            />
          </Link>

          <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">
              <Link
                href={`/shop/${product.slug}`}
                className="font-medium underline-offset-4 hover:underline"
              >
                {product.name}
              </Link>
              <span className="text-muted-foreground"> — {colorway.name}</span>
            </p>
            <Link
              href={`/shop/${product.slug}`}
              className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              View product
              <ArrowUpRight className="size-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </figcaption>
        </figure>

        <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-none border border-border bg-border sm:grid-cols-4">
          {specs.map((spec) => (
            <div key={spec.label} className="bg-background px-5 py-5 sm:px-6">
              <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {spec.label}
              </dt>
              <dd className="mt-1.5 text-sm">{spec.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
