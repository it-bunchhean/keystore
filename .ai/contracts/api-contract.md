# KeyStore API Contract

**Project:** KeyStore Ecommerce  
**Backend:** Java 21, Spring Boot, Spring Security  
**Frontend:** React / Next.js, TypeScript  
**API Style:** REST API  
**API Version:** v1

---

## 1. General Rules

Both agents MUST follow these rules.

1. Backend is the source of truth for API contracts.
2. Frontend must consume existing backend endpoints.
3. Never invent endpoints, request fields, or response fields.
4. Never assume an endpoint exists without inspecting the backend.
5. Backend changes must be documented in this contract.
6. Frontend changes must follow the latest API contract.
7. Preserve existing endpoint behavior unless a change is approved.
8. Communicate breaking changes before implementing them.

## 2. API Configuration

| Property | Value |
|---|---|
| Base URL | `http://localhost:8080/api/v1` |
| API Documentation | `/v3/api-docs` |
| Swagger UI | `/swagger-ui.html` |
| Content-Type | `application/json` |
| Authentication | JWT Bearer Token |

Production API URL must be configured through environment variables.

## 3. Response Standards

### Success Response

Follow the actual backend response structure.

Do not introduce a global response wrapper unless the backend already uses one.

### Error Response

Document the actual backend error structure here.

Example structure (not an assumed implementation):

```json
{
  "status": 400,
  "message": "Validation failed",
  "timestamp": "2026-12-26T10:00:00"
}
```

Frontend must handle:

- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 409: Conflict
- 500: Internal Server Error

## 4. Authentication API

Document existing endpoints.

| Method | Endpoint | Description | Status |
|---|---|---|---|
| POST | `/auth/register` | Register account | Verify |
| POST | `/auth/login` | Login | Verify |
| POST | `/auth/refresh` | Refresh token | Verify |
| POST | `/auth/logout` | Logout | Verify |

For each endpoint, document:

- Request DTO
- Response DTO
- Validation rules
- Authentication requirements
- Error responses

## 5. User API

| Method | Endpoint | Description | Status |
|---|---|---|---|
| GET | `/users/me` | Get current user | Verify |
| PUT | `/users/me` | Update current user | Verify |

Only retain endpoints that actually exist in the backend.

## 6. Product API

| Method | Endpoint | Description | Status |
|---|---|---|---|
| GET | `/products` | Public page of active products | Implemented |
| GET | `/products/{slug}` | Public active product by slug | Implemented |
| GET | `/products/admin` | Admin page of products in all statuses | Implemented |
| GET | `/products/id/{productId}` | Admin product detail by ID | Implemented |
| POST | `/products` | Admin creates a product | Implemented |
| PUT | `/products/{productId}` | Admin replaces editable product fields | Implemented |
| DELETE | `/products/{productId}` | Admin deletes a product | Implemented |

### Product Request DTOs

`POST /products` uses `CreateProductRequest`:

```json
{
  "name": "KeyStore 75",
  "brand": "KeyStore",
  "slug": "keystore-75",
  "tagline": "A compact mechanical keyboard",
  "description": "Product description",
  "price": 129.99,
  "currency": "USD",
  "layout": "SEVENTY_FIVE_PERCENT",
  "switchType": "LINEAR",
  "categoryId": 1,
  "highlights": ["Hot-swappable"],
  "specs": [{ "label": "Layout", "value": "75%" }],
  "variants": [{
    "name": "Black",
    "color": "#202020",
    "imageUrl": "https://example.test/keyboard.png",
    "sku": "KS75-BLK",
    "stockQuantity": 10
  }],
  "images": ["https://example.test/keyboard.png"],
  "featured": false,
  "badge": "NEW",
  "status": "DRAFT"
}
```

Required: `name`, lowercase hyphenated `slug`, `price` greater than zero, and `categoryId`. Currency, when supplied, must be a three-letter code. Nested `specs` and `variants` are validated. Omitted status defaults to `DRAFT`; omitted currency defaults to `USD`.

`PUT /products/{productId}` uses `UpdateProductRequest` with the editable product fields: `name`, `brand`, `slug`, `tagline`, `description`, `price`, `currency`, `layout`, `switchType`, `categoryId`, `highlights`, `specs`, `images`, `featured`, `badge`, and `status`. `name`, `slug`, `price`, `categoryId`, and `status` are required. Null or omitted collection fields are replaced with empty collections. Product variants are managed through the variant endpoints below.

Successful create returns `201` and `ProductResponse`; update/detail return `200`; delete returns `204`. `ProductResponse` contains `id`, `slug`, `name`, `brand`, `tagline`, `description`, `price`, `currency`, `layout`, `switchType`, `colorways`, `highlights`, `specs`, `rating`, `reviewCount`, `badge`, `status`, `categoryId`, `inStock`, `featured`, `stockQuantity`, and `images`.

Example `ProductResponse`:

```json
{
  "id": 12,
  "slug": "keystore-75",
  "name": "KeyStore 75",
  "brand": "KeyStore",
  "tagline": "A compact mechanical keyboard",
  "description": "Product description",
  "price": 129.99,
  "currency": "USD",
  "layout": "SEVENTY_FIVE_PERCENT",
  "switchType": "LINEAR",
  "colorways": [{ "id": 44, "name": "Black", "color": "#202020", "imageUrl": "https://example.test/keyboard.png" }],
  "highlights": ["Hot-swappable"],
  "specs": [{ "label": "Layout", "value": "75%" }],
  "rating": 0.0,
  "reviewCount": 0,
  "badge": "NEW",
  "status": "ACTIVE",
  "categoryId": 1,
  "inStock": true,
  "featured": false,
  "stockQuantity": 10,
  "images": ["https://example.test/keyboard.png"]
}
```

Public reads require no authentication. Admin list, ID detail, create, update, and delete require a JWT with the `ADMIN` role. Conflicts return `409`; missing products/categories return `404`; DTO validation failures return `400`.

### Product Integration Rules

- Use backend-defined product fields.
- Respect pagination and sorting parameters.
- Do not calculate authoritative product prices in the frontend.
- Use backend-defined product variant information.

## 7. Product Variant API

| Method | Endpoint | Description | Status |
|---|---|---|---|
| GET | `/products/{productId}/variants` | Admin paged list, including inactive variants | Implemented |
| GET | `/products/{productId}/variants/{variantId}` | Admin variant details | Implemented |
| POST | `/products/{productId}/variants` | Admin creates a variant | Implemented |
| PATCH | `/products/{productId}/variants/{variantId}` | Admin updates a variant | Implemented |
| DELETE | `/products/{productId}/variants/{variantId}` | Admin deactivates a variant | Implemented |

Variant writes use `VariantRequest`: `sku` (required, max 100), `name` (optional, max 120), `color`, `imageUrl` (max 2048), `keyboardLayout`, `switchType`, `price` (required, greater than zero), `currency` (optional, three letters), and `stock` (required, zero or greater). On create, an omitted name falls back to color and then SKU. Successful create returns `201`; reads and update return `200`; deactivation returns `204`. `VariantResponse` contains `id`, `sku`, `name`, `color`, `imageUrl`, `layout`, `switchType`, `price`, `currency`, `stock`, `reserved`, and `active`. All variant management endpoints require the `ADMIN` role.

Example variant request and response:

```json
{
  "sku": "KS75-BLK",
  "name": "Black",
  "color": "#202020",
  "imageUrl": "https://example.test/keyboard.png",
  "keyboardLayout": "SEVENTY_FIVE_PERCENT",
  "switchType": "LINEAR",
  "price": 129.99,
  "currency": "USD",
  "stock": 10
}
```

```json
{
  "id": 44,
  "sku": "KS75-BLK",
  "name": "Black",
  "color": "#202020",
  "imageUrl": "https://example.test/keyboard.png",
  "layout": "SEVENTY_FIVE_PERCENT",
  "switchType": "LINEAR",
  "price": 129.99,
  "currency": "USD",
  "stock": 10,
  "reserved": 0,
  "active": true
}
```

### Product API Change Log

| Date | Endpoint | Change Type | Request Changes | Response Changes | Breaking Change | Responsible Agent |
|---|---|---|---|---|---|---|
| 2026-12-26 | Product management and nested variant routes | Added / documented | Added optional product `brand`, variant `name` and `imageUrl`, plus full update DTO | Added product `brand`, `status`, `categoryId`; variant `name`, `imageUrl` | No (additive fields/routes) | Codex |

## 8. Shopping Cart API

| Method | Endpoint | Description | Status |
|---|---|---|---|
| GET | `/cart` | Get current cart | Verify |
| POST | `/cart/items` | Add item to cart | Verify |
| PUT | `/cart/items/{itemId}` | Update item quantity | Verify |
| DELETE | `/cart/items/{itemId}` | Remove cart item | Verify |
| DELETE | `/cart` | Clear cart | Verify |

### Cart Integration Rules

- Cart belongs to the authenticated user.
- Frontend must not calculate authoritative prices.
- Quantity validation must follow backend rules.
- Cart totals must come from backend responses.

## 9. Address API

| Method | Endpoint | Description | Status |
|---|---|---|---|
| GET | `/addresses` | Get user addresses | Verify |
| GET | `/addresses/{id}` | Get address details | Verify |
| POST | `/addresses` | Create address | Verify |
| PUT | `/addresses/{id}` | Update address | Verify |
| DELETE | `/addresses/{id}` | Delete address | Verify |

## 10. Order API

| Method | Endpoint | Description | Status |
|---|---|---|---|
| GET | `/orders` | Get user orders | Verify |
| GET | `/orders/{id}` | Get order details | Verify |
| POST | `/orders` | Create order | Verify |
| POST | `/orders/{id}/cancel` | Cancel order | Verify |

All order operations must follow backend authorization and business rules.

## 11. Frontend Integration Rules

OpenCode must:

1. Inspect the existing API client before creating another one.
2. Use environment variables for API configuration.
3. Reuse existing authentication mechanisms.
4. Create or update service functions for API requests.
5. Handle loading, success, and error states.
6. Follow actual backend DTO structures.
7. Avoid direct HTTP requests inside reusable UI components.
8. Never store authoritative business logic in frontend code.

## 12. Backend Development Rules

Codex must:

1. Inspect existing controllers, services, DTOs, and entities.
2. Preserve existing API compatibility.
3. Update OpenAPI documentation.
4. Update this contract when API behavior changes.
5. Document request and response examples.
6. Document authentication and authorization requirements.
7. Run relevant tests before reporting completion.

## 13. API Change Management

Whenever an endpoint changes, document:

| Field | Description |
|---|---|
| Date | Date of change |
| Endpoint | Affected endpoint |
| Change Type | Added / Modified / Deprecated / Removed |
| Request Changes | Changed request fields |
| Response Changes | Changed response fields |
| Breaking Change | Yes / No |
| Responsible Agent | Codex / OpenCode |

Never silently introduce breaking changes.

## 14. Integration Checklist

### Backend — Codex

- [ ] Endpoint exists.
- [ ] Request DTO verified.
- [ ] Response DTO verified.
- [ ] Validation implemented.
- [ ] Authentication verified.
- [ ] Authorization verified.
- [ ] Tests passed.
- [ ] OpenAPI updated.
- [ ] Contract updated.

### Frontend — OpenCode

- [ ] Existing API client inspected.
- [ ] Endpoint verified.
- [ ] Request types match backend.
- [ ] Response types match backend.
- [ ] Authentication integrated.
- [ ] Loading state implemented.
- [ ] Error handling implemented.
- [ ] Frontend integration tested.

### Final Integration

- [ ] Frontend connects to backend.
- [ ] API requests work.
- [ ] API responses are handled correctly.
- [ ] Authentication works.
- [ ] No unexpected console errors.
- [ ] No unexpected backend errors.

---

**Contract Ownership:** Backend (Codex)  
**Contract Consumer:** Frontend (OpenCode)  
**Final Approval:** Project Owner
