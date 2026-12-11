import type { ProductService } from "../contracts";
import { NotImplementedError } from "../http";

/**
 * Spring Boot integration placeholder.
 *
 * Expected endpoints (adjust to the backend contract):
 *   GET /products?layout=&switchType=&sort=&featuredOnly=
 *   GET /products/{slug}
 */
export const productsApi: ProductService = {
  async list() {
    // TODO(spring-boot): return apiFetch<Product[]>(`/products${toQueryString(query)}`);
    throw new NotImplementedError("productsApi.list");
  },

  async getBySlug() {
    // TODO(spring-boot): return apiFetch<Product>(`/products/${slug}`) and map 404 to null.
    throw new NotImplementedError("productsApi.getBySlug");
  },
};
