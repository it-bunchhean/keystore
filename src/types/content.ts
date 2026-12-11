export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  location: string;
  productSlug: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  icon: "switch" | "battery" | "connect" | "build";
}
