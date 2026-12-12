import { KeyboardImage } from "@/components/keyboard/keyboard-image";
import { SectionHeading } from "@/components/layout/section-heading";
import type { Product, Testimonial } from "@/types";

interface TestimonialsProps {
  testimonials: Testimonial[];
  products: Product[];
}

export function Testimonials({ testimonials, products }: TestimonialsProps) {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="container pt-28 sm:pt-40"
    >
      <div id="testimonials-heading">
        <SectionHeading
          title="What Our Users Say"
          description="Trusted by creators, developers, and professionals who demand precision and design perfection."
        />
      </div>

      <ul className="mt-14 grid gap-5 md:grid-cols-3">
        {testimonials.map((testimonial) => {
          const product = products.find(
            (item) => item.slug === testimonial.productSlug,
          );
          const colorway = product?.colorways[0];

          return (
            <li key={testimonial.id}>
              <figure className="flex h-full flex-col overflow-hidden rounded-2xl border border-border shadow-soft transition-shadow duration-300 hover:shadow-lift">
                {product && colorway && (
                  <KeyboardImage
                    layout={product.layout}
                    colorway={colorway}
                    src={product.images[0]}
                    title={`${product.name} keyboard`}
                    className="aspect-[4/3]"
                  />
                )}
                <blockquote className="flex-1 p-6 text-sm leading-relaxed text-muted-foreground">
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className="px-6 pb-6 text-sm">
                  <span className="block font-medium">{testimonial.author}</span>
                  <span className="text-xs text-muted-foreground">
                    {testimonial.role} — {testimonial.location}
                  </span>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
