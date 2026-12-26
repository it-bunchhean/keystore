import type { Metadata } from "next";
import { SectionHeading } from "@/components/layout/section-heading";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { productService } from "@/services";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse the full KeyStore collection of premium mechanical keyboards.",
};

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const products = await productService.list();

  return (
    <div className="container pb-24 pt-12 sm:pt-20">
      <SectionHeading
        as="h1"
        title="The Collection"
        description="Six keyboards, one standard of craft. Filter by layout or switch feel to find yours."
        className="mb-14"
      />
      <ShopBrowser products={products} />
    </div>
  );
}
