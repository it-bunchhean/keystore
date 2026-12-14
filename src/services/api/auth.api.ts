import "dotenv/config";
import type { AuthService } from "../contracts";
import { NotImplementedError } from "../http";

const API_BASE_URL = process.env.next_public_api_base_url ?? "http://localhost:8080";

export const authApi: AuthService = {
  async login(payload: LoginPayload) {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({email, password}),
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(error || `Request failed with status ${response.status}`);
    }

    return response.json();

  },

  async register(payload: RegisterPayload) {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/regsiter`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => null) ;

    if (!response.ok) {
        throw new Error(error || `Registration failed (${response.status})`);
    }

    return data;
  },
};
