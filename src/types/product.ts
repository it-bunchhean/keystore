export type KeyboardLayout = "60%" | "65%" | "75%";

export type SwitchType = "Linear" | "Tactile" | "Clicky";

export interface Colorway {
  id: string;
  name: string;
  /** Hex colors used by the SVG keyboard renderer and the swatch picker. */
  case: string;
  keys: string;
  modifiers: string;
  accent: string;
  legend: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  /** Price in USD, major units (e.g. 129 = $129.00). */
  price: number;
  layout: KeyboardLayout;
  switchType: SwitchType;
  colorways: Colorway[];
  highlights: string[];
  specs: ProductSpec[];
  rating: number;
  reviewCount: number;
  badge?: "New" | "Bestseller" | "Limited";
  inStock: boolean;
  featured: boolean;
}

export type ProductSort = "featured" | "price-asc" | "price-desc" | "rating";

export interface ProductQuery {
  layout?: KeyboardLayout;
  switchType?: SwitchType;
  sort?: ProductSort;
  featuredOnly?: boolean;
}
