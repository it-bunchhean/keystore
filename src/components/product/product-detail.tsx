"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ShoppingBag, Truck, ShieldCheck } from "lucide-react";
import { KeyboardImage } from "@/components/keyboard/keyboard-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types";
import { ColorwayPicker } from "./colorway-picker";
import { QuantityStepper } from "./quantity-stepper";
import { Rating } from "./rating";

export function ProductDetail({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [colorwayId, setColorwayId] = useState(product.colorways[0].id);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const colorway =
    product.colorways.find((item) => item.id === colorwayId) ??
    product.colorways[0];

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 2400);
    return () => window.clearTimeout(timer);
  }, [added]);

  return (
    <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
      <div className="space-y-4">
        <KeyboardImage
          layout={product.layout}
          colorway={colorway}
          src={product.images[0]}
          title={`${product.name} in ${colorway.name}`}
          priority
          sizes="(min-width: 1024px) 56vw, 100vw"
          className="aspect-[5/4] rounded-none"
        />
        {product.images[1] ? (
          <KeyboardImage
            layout={product.layout}
            colorway={colorway}
            src={product.images[1]}
            title={`${product.name} side view`}
            sizes="(min-width: 1024px) 56vw, 100vw"
            className="aspect-[16/7] rounded-none"
          />
        ) : (
          <KeyboardImage
            layout={product.layout}
            colorway={colorway}
            view="flat"
            title={`${product.name} top view`}
            className="aspect-[16/7] rounded-none"
          />
        )}
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="flex items-center gap-3">
          {product.badge && <Badge>{product.badge}</Badge>}
          <Badge variant="muted">{product.layout}</Badge>
          <Badge variant="muted">{product.switchType}</Badge>
        </div>

        <h1 className="mt-5 text-4xl font-medium tracking-tightest sm:text-5xl">
          {product.name}
        </h1>
        <p className="mt-2 text-muted-foreground">{product.tagline}</p>

        <div className="mt-4 flex items-center gap-4">
          <p className="text-2xl font-medium">{formatPrice(product.price)}</p>
          <Rating value={product.rating} count={product.reviewCount} />
        </div>

        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
          {product.description}
        </p>

        <div className="mt-8 space-y-6">
          <div>
            <p className="mb-3 text-sm font-medium">
              Colorway: <span className="text-muted-foreground">{colorway.name}</span>
            </p>
            <ColorwayPicker
              colorways={product.colorways}
              value={colorway.id}
              onChange={setColorwayId}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <QuantityStepper
              value={quantity}
              onChange={setQuantity}
              label={`Quantity of ${product.name}`}
            />
            <Button
              size="lg"
              variant="outline"
              className="flex-1"
              disabled={!product.inStock}
              onClick={() => {
                addItem(product.id, colorway.id, quantity);
                setAdded(true);
              }}
            >
              {product.inStock ? (
                added ? (
                  <>
                    <Check /> Added to cart
                  </>
                ) : (
                  <>
                    <ShoppingBag /> Add to cart
                  </>
                )
              ) : (
                "Sold out"
              )}
            </Button>
          </div>

          <p className="min-h-5 text-sm" role="status" aria-live="polite">
            {added && (
              <Link
                href="/cart"
                className="underline underline-offset-4 hover:text-muted-foreground"
              >
                View cart
              </Link>
            )}
          </p>
        </div>

        <ul className="mt-2 grid gap-3 border-y border-border py-6 text-sm">
          <li className="flex items-center gap-3 text-muted-foreground">
            <Truck className="size-4 text-foreground" aria-hidden="true" />
            Free worldwide shipping on orders over $150
          </li>
          <li className="flex items-center gap-3 text-muted-foreground">
            <ShieldCheck className="size-4 text-foreground" aria-hidden="true" />
            2-year warranty · 30-day returns
          </li>
        </ul>

        <section aria-labelledby="highlights-heading" className="mt-8">
          <h2 id="highlights-heading" className="text-sm font-medium">
            Highlights
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {product.highlights.map((highlight) => (
              <li key={highlight} className="flex gap-3">
                <Check className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />
                {highlight}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="specs-heading" className="mt-8">
          <h2 id="specs-heading" className="text-sm font-medium">
            Specifications
          </h2>
          <dl className="mt-3 divide-y divide-border border-y border-border text-sm">
            {product.specs.map((spec) => (
              <div
                key={spec.label}
                className="flex justify-between gap-6 py-3"
              >
                <dt className="text-muted-foreground">{spec.label}</dt>
                <dd className="text-right">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
