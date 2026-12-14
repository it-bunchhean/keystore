---
name: spring-boot-integration
description: How to connect the KeyStore Next.js frontend to the separately developed Spring Boot backend by replacing mock services with real API calls. Use when implementing or changing anything in src/services, src/data/mock-services.ts, or env configuration related to the API. Frontend only — never write backend code.
---

# Spring Boot integration — KeyStore

The backend is a **separate Spring Boot project**. This skill covers only the frontend side of the contract. Do not create Spring code, endpoints, databases, or JWT/session mechanics in this repository.

## How the seam works

```
UI ──► src/services/index.ts ──► mock implementations   (src/data/mock-services.ts)   NEXT_PUBLIC_USE_MOCKS != "false"
                             └─► API placeholders       (src/services/api/*.api.ts)    NEXT_PUBLIC_USE_MOCKS == "false"
```

- `src/services/contracts.ts` — the interfaces the UI depends on (`ProductService`, `AuthService`, `ContentService`).
- `src/services/api/*.api.ts` — currently placeholders that throw `NotImplementedError`. This is where you write the real calls.
- `src/services/http.ts` — `apiFetch<T>()` placeholder. Implement once; every API service reuses it.
- `src/lib/env.ts` — `apiBaseUrl` and `useMocks`.
- `.env.example` — documents `NEXT_PUBLIC_API_BASE_URL` and `NEXT_PUBLIC_USE_MOCKS`.

## Step 1 — agree on the contract first

Before coding, get (or write down with the backend team) for each endpoint: method, path, request body, response body, status codes, error shape, pagination, and auth requirement. Suggested starting point to confirm, not assume:

| Service method | Suggested endpoint |
| --- | --- |
| `productService.list(query)` | `GET /products?layout=&switchType=&sort=&featuredOnly=` |
| `productService.getBySlug(slug)` | `GET /products/{slug}` (404 → `null`) |
| `contentService.getTestimonials()` | `GET /testimonials` |
| `authService.login(payload)` | `POST /auth/login` |
| `authService.register(payload)` | `POST /auth/register` |
| `adminService.signIn(payload)` | `POST /admin/auth/login` |
| `adminService.getOverview()` | `GET /admin/overview` |
| `adminService.listOrders(query)` | `GET /admin/orders?status=&search=` |
| `adminService.updateOrderStatus(id, status)` | `PATCH /admin/orders/{id}/status` |
| `adminService.listCustomers()` | `GET /admin/customers` |
| `adminService.listInventory()` | `GET /admin/inventory` |
| `adminService.updateInventory(update)` | `PATCH /admin/inventory/{productId}` |

Cart and checkout are currently client-only (`useCart`, `localStorage`). Cart sync and orders (`/cart`, `/orders`) are future work; add them through the same process.

## Step 2 — implement `apiFetch`

In `src/services/http.ts`:

```ts
export class ApiError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", Accept: "application/json", ...init?.headers },
  });

  if (!response.ok) {
    const details = await response.json().catch(() => undefined);
    throw new ApiError(response.status, response.statusText, details);
  }
  return (await response.json()) as T;
}
```

Notes:
- Server components call this on the server, so the backend URL must be reachable from the Next.js server. If the browser also calls it, CORS must allow the frontend origin (a backend concern — ask for it, don't work around it).
- Decide caching deliberately. For catalog data use `next: { revalidate: 60 }` in `init`; for user-specific data use `cache: "no-store"`.

## Step 3 — implement one API service

Pattern for `src/services/api/products.api.ts`:

```ts
import type { Product, ProductQuery } from "@/types";
import type { ProductService } from "../contracts";
import { ApiError, apiFetch } from "../http";

function toQueryString(query: ProductQuery = {}): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null) params.set(key, String(value));
  });
  const text = params.toString();
  return text ? `?${text}` : "";
}

export const productsApi: ProductService = {
  list: (query) => apiFetch<Product[]>(`/products${toQueryString(query)}`),
  async getBySlug(slug) {
    try {
      return await apiFetch<Product>(`/products/${encodeURIComponent(slug)}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  },
};
```

If the backend DTO differs from `Product`, add a DTO type and a `mapProduct(dto): Product` function in the same file. Components must keep receiving `Product` from `src/types`.

## Step 4 — authentication

Do **not** guess. Ask which mechanism the backend uses (HTTP-only cookie session vs. bearer token). Only then:

- Cookie session: use `credentials: "include"` in `apiFetch`; no client-side token storage.
- Bearer token: decide storage with the backend team and security requirements; never put secrets in `NEXT_PUBLIC_*` variables.
- Add route protection (middleware) only after the mechanism is decided.
- Keep `AuthForm` unchanged: it already calls `authService` and handles errors.
- The admin gate in `src/components/admin/admin-session.tsx` is demo-only and in-memory. Every admin endpoint must independently authenticate and authorize the caller; never rely on the UI gate.

## Step 5 — switch over

1. Set `NEXT_PUBLIC_API_BASE_URL` and `NEXT_PUBLIC_USE_MOCKS=false` in `.env.local`.
2. Run the Spring Boot service locally and verify each page: home, shop (filters), product page (404 for unknown slug), login, register.
3. Static generation: `generateStaticParams` in `shop/[slug]/page.tsx` calls the service at build time. Either make sure the API is reachable during `next build`, or remove it and let the route render on demand.

## Checklist before declaring integration done

- [ ] Contract documented and matches the code.
- [ ] Every method in `contracts.ts` has a real implementation (no remaining `NotImplementedError`).
- [ ] Errors surface as friendly UI states, not stack traces.
- [ ] No component imports `@/data/*`.
- [ ] Mock implementations still compile so the UI can run offline (`NEXT_PUBLIC_USE_MOCKS=true`).
- [ ] Admin endpoints reject non-admin callers server-side, not only in the UI.
- [ ] `npm run typecheck && npm run lint && npm run build` pass with mocks **and** with the API enabled.

## Don'ts

- Don't add `app/api` routes as a stand-in backend.
- Don't add Prisma, SQL, or any persistence.
- Don't write Spring Boot code or OpenAPI servers here. (Generating a TypeScript client from the backend's OpenAPI spec is fine once it exists.)
- Don't hardcode URLs or credentials.
