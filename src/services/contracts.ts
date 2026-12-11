import type {
  AuthResult,
  LoginPayload,
  Product,
  ProductQuery,
  RegisterPayload,
  Testimonial,
} from "@/types";

/**
 * Service contracts. The UI depends ONLY on these interfaces.
 * Two implementations exist:
 *   - src/data/mock-services.ts      (mock data, default)
 *   - src/services/api/*.api.ts      (Spring Boot placeholders)
 */

export interface ProductService {
  list(query?: ProductQuery): Promise<Product[]>;
  getBySlug(slug: string): Promise<Product | null>;
}

export interface AuthService {
  login(payload: LoginPayload): Promise<AuthResult>;
  register(payload: RegisterPayload): Promise<AuthResult>;
}

export interface ContentService {
  getTestimonials(): Promise<Testimonial[]>;
}
