import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/layout/section-heading";
import { ProductGrid } from "@/components/product/product-grid";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types";

export function FeaturedCollection({ products }: { products: Product[] }) {
  return (
    <section
      aria-labelledby="collection-heading"
      className="container pt-28 sm:pt-40"
    >
      <div id="collection-heading">
        <SectionHeading
          title="Every Detail Crafted to Inspire"
          description="From precision-engineered keys to sleek aluminum finishing, every aspect of KeyStore is designed to deliver both style and substance."
        />
      </div>

      <div className="mt-14">
        <ProductGrid products={products} />
      </div>

      <div className="mt-14 flex justify-center">
        <Button asChild variant="outline">
          <Link href="/shop">
            See all products <ArrowUpRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
