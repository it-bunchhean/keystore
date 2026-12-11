import type { AuthService } from "../contracts";
import { NotImplementedError } from "../http";

/**
 * Spring Boot integration placeholder.
 *
 * Expected endpoints (adjust to the backend contract):
 *   POST /auth/login     { email, password }
 *   POST /auth/register  { name, email, password }
 *
 * Session/token handling is intentionally NOT implemented here.
 * Agree on the mechanism with the backend team first.
 */
export const authApi: AuthService = {
  async login() {
    // TODO(spring-boot): return apiFetch<AuthResult>("/auth/login", { method: "POST", body: ... });
    throw new NotImplementedError("authApi.login");
  },

  async register() {
    // TODO(spring-boot): return apiFetch<AuthResult>("/auth/register", { method: "POST", body: ... });
    throw new NotImplementedError("authApi.register");
  },
};
