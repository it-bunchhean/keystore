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
 * Result returned by the Next.js auth BFF after login. Tokens are stored in an
 * httpOnly cookie by the Route Handler and are never exposed to browser JS.
 */
export interface AuthResult {
  authenticated: true;
}
