import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";
import { productService } from "@/services";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  const products = await productService.list();

  return (
    <div className="container pb-24 pt-12 sm:pt-20">
      <h1 className="mb-10 text-4xl font-medium tracking-tightest sm:text-5xl">
        Your cart
      </h1>
      <CartView products={products} />
    </div>
  );
}
