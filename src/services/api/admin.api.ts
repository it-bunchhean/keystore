import type { AdminService } from "../contracts";
import { NotImplementedError } from "../http";

/**
 * Spring Boot integration placeholder for the admin console.
 *
 * Expected endpoints (adjust to the backend contract):
 *   POST  /admin/auth/login              { email, password }
 *   GET   /admin/overview
 *   GET   /admin/orders?status=&search=
 *   GET   /admin/orders/{id}
 *   PATCH /admin/orders/{id}/status      { status }
 *   GET   /admin/customers
 *   GET   /admin/inventory
 *   PATCH /admin/inventory/{productId}   { stock?, status? }
 *
 * Every endpoint must reject non-admin sessions on the server. The UI gate is
 * not a security boundary. Session handling is intentionally not implemented
 * until the authentication mechanism is agreed with the backend team.
 */
export const adminApi: AdminService = {
  async signIn() {
    // TODO(spring-boot): return apiFetch<AdminSession>("/admin/auth/login", { method: "POST", body: ... });
    throw new NotImplementedError("adminApi.signIn");
  },

  async getOverview() {
    // TODO(spring-boot): return apiFetch<AdminOverview>("/admin/overview");
    throw new NotImplementedError("adminApi.getOverview");
  },

  async listOrders() {
    // TODO(spring-boot): return apiFetch<AdminOrder[]>(`/admin/orders${query}`);
    throw new NotImplementedError("adminApi.listOrders");
  },

  async getOrder() {
    // TODO(spring-boot): return apiFetch<AdminOrder>(`/admin/orders/${id}`);
    throw new NotImplementedError("adminApi.getOrder");
  },

  async updateOrderStatus() {
    // TODO(spring-boot): return apiFetch<AdminOrder>(`/admin/orders/${id}/status`, { method: "PATCH", body: ... });
    throw new NotImplementedError("adminApi.updateOrderStatus");
  },

  async listCustomers() {
    // TODO(spring-boot): return apiFetch<AdminCustomer[]>("/admin/customers");
    throw new NotImplementedError("adminApi.listCustomers");
  },

  async listInventory() {
    // TODO(spring-boot): return apiFetch<AdminInventoryItem[]>("/admin/inventory");
    throw new NotImplementedError("adminApi.listInventory");
  },

  async updateInventory() {
    // TODO(spring-boot): return apiFetch<AdminInventoryItem>(`/admin/inventory/${update.productId}`, { method: "PATCH", body: ... });
    throw new NotImplementedError("adminApi.updateInventory");
  },
};
