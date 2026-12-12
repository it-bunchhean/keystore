import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/layout/section-heading";
import { ProductGrid } from "@/components/product/product-grid";
import type { Product } from "@/types";

export function FeaturedCollection({ products }: { products: Product[] }) {
  return (
    <section
      aria-labelledby="collection-heading"
      className="container pt-28 sm:pt-40"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div id="collection-heading" className="max-w-xl">
          <SectionHeading
            align="left"
            eyebrow="02 — Collection"
            title="Every detail crafted to inspire"
            description="From precision-engineered keys to sleek aluminum finishing, every aspect of KeyStore is designed to deliver both style and substance."
          />
        </div>
        <Link
          href="/shop"
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm underline-offset-4 transition-colors hover:text-muted-foreground hover:underline sm:pb-1"
        >
          See all products
          <ArrowUpRight className="size-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="mt-14">
        <ProductGrid products={products} />
      </div>
    </section>
  );
}
