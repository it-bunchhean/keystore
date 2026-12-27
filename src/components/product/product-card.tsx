import Link from "next/link";
import { KeyboardImage } from "@/components/keyboard/keyboard-image";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types";
import { QuickAddButton } from "./quick-add-button";
import { ProductWishlistButton } from "./product-wishlist-button";

export function ProductCard({ product }: { product: Product }) {
  const colorway = product.colorways[0];

  return (
    <article className="group">
      <div className="relative">
        <Link
          href={`/shop/${product.slug}`}
          className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <div className="relative overflow-hidden rounded-none">
            <KeyboardImage
              layout={product.layout}
              colorway={colorway}
              src={product.images[0]}
              title={`${product.name} in ${colorway.name}`}
              className="aspect-[3/4] rounded-sm"
              interactive
            />
            {product.images[1] && (
            <KeyboardImage
              layout={product.layout}
              colorway={colorway}
              src={product.images[1]}
              title={`${product.name} alternate view`}
              className="pointer-events-none absolute inset-0 aspect-[3/4] rounded-sm opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            />
            )}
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
        <div className="absolute right-2 top-2">
          <ProductWishlistButton name={product.name} />
        </div>
      </div>

      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="line-clamp-2 min-h-10 text-xs font-medium sm:text-sm">
            <Link
              href={`/shop/${product.slug}`}
              className="hover:underline hover:underline-offset-4"
            >
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 text-xs font-medium">
            {formatPrice(product.price)} <span className="font-normal text-muted-foreground">· {product.layout}</span>
          </p>
          <ul className="mt-2 flex items-center gap-1.5" aria-label={`${product.name} available colorways`}>
            {product.colorways.map((item) => <li key={item.id}>
              <span
                className="block size-3.5 rounded-full border border-foreground/20"
                style={{ backgroundColor: item.case }}
                title={item.name}
                aria-label={item.name}
              />
            </li>)}
          </ul>
        </div>
        <QuickAddButton product={product} />
      </div>
    </article>
  );
}
