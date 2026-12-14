import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductDetail } from "@/components/product/product-detail";
import { ProductGrid } from "@/components/product/product-grid";
import { productService } from "@/services";

interface ProductPageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  const products = await productService.list();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const product = await productService.getBySlug(params.slug);
  if (!product) return { title: "Product not found" };
  return { title: product.name, description: product.tagline };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await productService.getBySlug(params.slug);
  if (!product) notFound();

  const all = await productService.list();
  const related = all.filter((item) => item.id !== product.id).slice(0, 3);

  return (
    <div className="container pb-24 pt-12 sm:pt-20">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted-foreground">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/shop" className="hover:text-foreground">
              Shop
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li aria-current="page" className="text-foreground">
            {product.name}
          </li>
        </ol>
      </nav>

      <ProductDetail product={product} />

      <section aria-labelledby="related-heading" className="mt-24">
        <h2
          id="related-heading"
          className="mb-8 text-2xl font-medium tracking-tightest"
        >
          You may also like
        </h2>
        <ProductGrid products={related} />
      </section>
    </div>
  );
}
