import type {
  AuthService,
  ContentService,
  ProductService,
} from "@/services/contracts";
import type { Product, ProductQuery } from "@/types";
import { products } from "./products";
import { testimonials } from "./testimonials";

/** Simulates network latency so loading states can be exercised. */
const delay = (ms = 250) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function applyQuery(items: Product[], query: ProductQuery = {}): Product[] {
  let result = items.filter((product) => {
    if (query.layout && product.layout !== query.layout) return false;
    if (query.switchType && product.switchType !== query.switchType) return false;
    if (query.featuredOnly && !product.featured) return false;
    return true;
  });

  switch (query.sort) {
    case "price-asc":
      result = [...result].sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      result = [...result].sort((a, b) => b.price - a.price);
      break;
    case "rating":
      result = [...result].sort((a, b) => b.rating - a.rating);
      break;
    default:
      break;
  }

  return result;
}

export const mockProductService: ProductService = {
  async list(query) {
    await delay();
    return applyQuery(products, query);
  },

  async getBySlug(slug) {
    await delay();
    return products.find((product) => product.slug === slug) ?? null;
  },
};

export const mockContentService: ContentService = {
  async getTestimonials() {
    await delay();
    return testimonials;
  },
};

export const mockAuthService: AuthService = {
  async login({ email }) {
    await delay(500);
    return {
      user: { id: "mock-user-1", name: email.split("@")[0] ?? "Guest", email },
    };
  },

  async register({ name, email }) {
    await delay(500);
    return { user: { id: "mock-user-2", name, email } };
  },
};
