import Link from "next/link";
import { KeyboardImage } from "@/components/keyboard/keyboard-image";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types";
import { QuickAddButton } from "./quick-add-button";

export function ProductCard({ product }: { product: Product }) {
  const colorway = product.colorways[0];

  return (
    <article className="group">
      <Link
        href={`/shop/${product.slug}`}
        className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <div className="relative overflow-hidden rounded-none">
          <KeyboardImage
            layout={product.layout}
            colorway={colorway}
            src={product.images[0]}
            title={`${product.name} in ${colorway.name}`}
            className="aspect-[4/3] rounded-sm sm:aspect-square"
            interactive
          />
          {(product.badge || !product.inStock) && (
            <Badge
              variant={product.inStock ? "default" : "outline"}
              className="absolute left-3 top-3"
            >
              {product.inStock ? product.badge : "Sold out"}
            </Badge>
          )}
        </div>
      </Link>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium">
            <Link
              href={`/shop/${product.slug}`}
              className="hover:underline hover:underline-offset-4"
            >
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatPrice(product.price)} · {product.layout}
          </p>
        </div>
        <QuickAddButton product={product} />
      </div>
    </article>
  );
}
