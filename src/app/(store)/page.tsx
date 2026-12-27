import { StorefrontHome } from "@/components/home/storefront-home";
import { productService } from "@/services";

export default async function HomePage() {
  const products = await productService.list();

  return (
    <StorefrontHome products={products} />
  );
}
