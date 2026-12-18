import type { AuthResult, AuthUser } from "@/types";
import type { AuthService } from "../contracts";
import { apiFetch } from "../http";

interface LoginResponseDto {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  accessTokenExpiresIn: number;
  refreshTokenExpiresAt: string;
}

interface UserResponseDto {
  id: number;
  username: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  status: string;
  roles: string[];
  createdAt: string;
}

function mapUser(dto: UserResponseDto): AuthUser {
  const fullName = [dto.firstName, dto.lastName].filter(Boolean).join(" ");
  return {
    id: String(dto.id),
    username: dto.username,
    name: fullName || dto.username,
    email: dto.email,
    firstName: dto.firstName,
    lastName: dto.lastName,
    phoneNumber: dto.phoneNumber,
    roles: dto.roles,
  };
}

/**
 * Auth endpoints on the Spring Boot backend (`/api/v1` context path).
 * The login response sets an HTTP-only refresh-token cookie; the access token
 * is returned without being persisted by this service.
 */
export const authApi: AuthService = {
  async login(payload) {
    const dto = await apiFetch<LoginResponseDto>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const result: AuthResult = {
      accessToken: dto.accessToken,
      tokenType: dto.tokenType,
      accessTokenExpiresIn: dto.accessTokenExpiresIn,
      refreshTokenExpiresAt: dto.refreshTokenExpiresAt,
    };
    return result;
  },

  async register(payload) {
    const dto = await apiFetch<UserResponseDto>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    return mapUser(dto);
  },
};
