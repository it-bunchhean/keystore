"use client";

import { useEffect, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

export function QuickAddButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(timer);
  }, [added]);

  const defaultColorway = product.colorways[0];

  return (
    <button
      type="button"
      disabled={!product.inStock}
      onClick={() => {
        addItem(product.id, defaultColorway.id);
        setAdded(true);
      }}
      aria-label={
        product.inStock
          ? `Add ${product.name} (${defaultColorway.name}) to cart`
          : `${product.name} is sold out`
      }
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-lg bg-foreground text-background transition-all duration-200 hover:bg-foreground/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30",
      )}
    >
      {added ? <Check className="size-4" /> : <ShoppingBag className="size-4" />}
      <span className="sr-only" aria-live="polite">
        {added ? `${product.name} added to cart` : ""}
      </span>
    </button>
  );
}
