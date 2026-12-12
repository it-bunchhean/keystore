import { BrandIntro } from "@/components/home/brand-intro";
import { FeaturedCollection } from "@/components/home/featured-collection";
import { FinalCta } from "@/components/home/final-cta";
import { Hero } from "@/components/home/hero";
import { Testimonials } from "@/components/home/testimonials";
import { contentService, productService } from "@/services";

export default async function HomePage() {
  const [products, testimonials] = await Promise.all([
    productService.list({ featuredOnly: true }),
    contentService.getTestimonials(),
  ]);

  const heroProduct =
    products.find((product) => product.slug === "core-65") ?? products[0];
  const ctaProduct =
    products.find((product) => product.slug === "pro-75") ?? products[0];

  if (!heroProduct || !ctaProduct) return null;

  const heroColorway =
    heroProduct.colorways.find((item) => item.id === "panda") ??
    heroProduct.colorways[0];
  const ctaColorway =
    ctaProduct.colorways.find((item) => item.id === "graphite") ??
    ctaProduct.colorways[0];

  return (
    <>
      <Hero product={heroProduct} colorway={heroColorway} />
      <BrandIntro />
      <FeaturedCollection products={products} />
      {/* <Testimonials testimonials={testimonials} products={products} /> */}
      <FinalCta product={ctaProduct} colorway={ctaColorway} />
    </>
  );
}
