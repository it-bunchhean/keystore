import type {
  AdminCustomer,
  AdminInventoryItem,
  AdminInventoryUpdate,
  AdminLoginPayload,
  AdminOrder,
  AdminOrderQuery,
  AdminOverview,
  AdminSession,
  AuthResult,
  AuthUser,
  LoginPayload,
  OrderStatus,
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
  register(payload: RegisterPayload): Promise<AuthUser>;
}

export interface ContentService {
  getTestimonials(): Promise<Testimonial[]>;
}

/**
 * Store administration. Every method is admin-only; the future Spring Boot
 * implementation must enforce that server-side, not just in the UI.
 */
export interface AdminService {
  signIn(payload: AdminLoginPayload): Promise<AdminSession>;
  getOverview(): Promise<AdminOverview>;
  listOrders(query?: AdminOrderQuery): Promise<AdminOrder[]>;
  getOrder(id: string): Promise<AdminOrder | null>;
  updateOrderStatus(id: string, status: OrderStatus): Promise<AdminOrder>;
  listCustomers(): Promise<AdminCustomer[]>;
  listInventory(): Promise<AdminInventoryItem[]>;
  updateInventory(update: AdminInventoryUpdate): Promise<AdminInventoryItem>;
}
