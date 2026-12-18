export interface AuthUser {
  id: string;
  username: string;
  name: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  roles: string[];
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
}

/**
 * Login result returned by the Spring Boot API. The refresh token is set as an
 * HTTP-only cookie by the backend, so it is intentionally not exposed here.
 */
export interface AuthResult {
  accessToken: string;
  tokenType: string;
  accessTokenExpiresIn: number;
  refreshTokenExpiresAt: string;
}
