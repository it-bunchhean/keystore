import type { Metadata } from "next";
import { SectionHeading } from "@/components/layout/section-heading";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { productService } from "@/services";

export const metadata: Metadata = {
  title: "Shop · KeyStore",
  description:
    "Browse the full KeyStore collection of premium mechanical keyboards.",
};

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const products = await productService.list();

  return (
    <div className="px-4 sm:px-[12%] pb-24 pt-10">
      <ShopBrowser products={products} />
    </div>
  );
}
