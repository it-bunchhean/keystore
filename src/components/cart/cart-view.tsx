"use client";

import Link from "next/link";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { KeyboardImage } from "@/components/keyboard/keyboard-image";
import { QuantityStepper } from "@/components/product/quantity-stepper";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types";

const FREE_SHIPPING_THRESHOLD = 150;
const FLAT_SHIPPING = 12;

export function CartView({ products }: { products: Product[] }) {
  const { lines, hydrated, setQuantity, removeItem, clear } = useCart();

  const detailed = lines.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId);
    const colorway = product?.colorways.find((item) => item.id === line.colorwayId);
    return product && colorway ? [{ line, product, colorway }] : [];
  });

  const subtotal = detailed.reduce(
    (total, item) => total + item.product.price * item.line.quantity,
    0,
  );
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;

  if (!hydrated) {
    return <div className="h-64" aria-busy="true" aria-label="Loading cart" />;
  }

  if (detailed.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-border px-6 py-24 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-surface">
          <ShoppingBag className="size-5" aria-hidden="true" />
        </span>
        <h2 className="mt-6 text-xl font-medium">Your cart is empty</h2>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Find a keyboard that fits the way you type and it will show up here.
        </p>
        <Button asChild className="mt-8">
          <Link href="/shop">
            Browse keyboards <ArrowRight />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
      <section aria-labelledby="cart-items-heading">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h2 id="cart-items-heading" className="text-sm font-medium">
            {detailed.length} {detailed.length === 1 ? "item" : "items"}
          </h2>
          <button
            type="button"
            onClick={clear}
            className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            Clear cart
          </button>
        </div>

        <ul className="divide-y divide-border">
          {detailed.map(({ line, product, colorway }) => (
            <li
              key={`${product.id}-${colorway.id}`}
              className="flex gap-5 py-6"
            >
              <Link
                href={`/shop/${product.slug}`}
                className="w-28 shrink-0 overflow-hidden rounded-none sm:w-36"
              >
                <KeyboardImage
                  layout={product.layout}
                  colorway={colorway}
                  src={product.images[0]}
                  title={`${product.name} in ${colorway.name}`}
                  sizes="(min-width: 640px) 144px, 112px"
                  className="aspect-square"
                />
              </Link>

              <div className="flex flex-1 flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-medium">
                      <Link
                        href={`/shop/${product.slug}`}
                        className="hover:underline hover:underline-offset-4"
                      >
                        {product.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {colorway.name} · {product.layout} · {product.switchType}
                    </p>
                  </div>
                  <p className="text-sm font-medium tabular-nums">
                    {formatPrice(product.price * line.quantity)}
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <QuantityStepper
                    value={line.quantity}
                    onChange={(value) =>
                      setQuantity(product.id, colorway.id, value)
                    }
                    label={`Quantity of ${product.name}, ${colorway.name}`}
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(product.id, colorway.id)}
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    aria-label={`Remove ${product.name}, ${colorway.name}`}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <aside
        aria-labelledby="summary-heading"
        className="h-fit rounded-none border border-border p-6 shadow-soft lg:sticky lg:top-24"
      >
        <h2 id="summary-heading" className="font-medium">
          Order summary
        </h2>
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Shipping</dt>
            <dd className="tabular-nums">
              {shipping === 0 ? "Free" : formatPrice(shipping)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-border pt-4 text-base font-medium">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatPrice(subtotal + shipping)}</dd>
          </div>
        </dl>

        {shipping > 0 && (
          <p className="mt-4 text-xs text-muted-foreground">
            Add {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more for free
            shipping.
          </p>
        )}

        {/* TODO(spring-boot): wire to the checkout/order endpoint. */}
        <Button size="lg" className="mt-6 w-full" disabled>
          Checkout
        </Button>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Checkout will be available once the backend is connected.
        </p>
      </aside>
    </div>
  );
}
