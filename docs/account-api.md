# Account API contract & BFF

The logged-in account area is implemented as a Backend-for-Frontend (BFF):

```
Browser ──► Next.js Route Handlers (/api/auth/*, /api/account/*) ──► Spring Boot (API_BASE_URL)
                  │
                  └─ JWT lives in httpOnly cookie `keystore_access_token`
```

- The browser never calls Spring Boot directly for account features and never
  receives the JWT.
- Server Components resolve the user through `src/lib/auth/session.ts`
  (`getCurrentUser()` → `GET /users/me` with `Authorization: Bearer <token>`).
- Client forms call `src/lib/api/account.ts`, which talks only to the Next.js
  Route Handlers below.

The Spring Boot project lives in a separate repository, so the backend code was
not modified here. Every endpoint below is expected to be authenticated with
`Authorization: Bearer <jwt>` except `/auth/login` and `/auth/register`.

## Spring Boot endpoints

`API_BASE_URL` includes the context path (for example
`http://localhost:8080/api/v1`).

### `POST /auth/login` (public)

Request:

```json
{ "email": "you@example.com", "password": "secret" }
```

Response `200`:

```json
{
  "accessToken": "<jwt>",
  "refreshToken": "<opaque refresh token>",
  "tokenType": "Bearer",
  "accessTokenExpiresIn": 900,
  "refreshTokenExpiresAt": "2027-01-19T12:00:00Z"
}
```

The Next.js login Route Handler stores `accessToken` in an
`HttpOnly; SameSite=Lax; Path=/; Secure` (production) cookie named
`keystore_access_token` with `Max-Age=accessTokenExpiresIn`. If Spring Boot
returns `Set-Cookie` headers (for example its refresh-token cookie), the Route
Handler forwards them to the browser. The token is never returned in the
Next.js response body.

### `POST /auth/register` (public)

Request:

```json
{
  "email": "you@example.com",
  "username": "yourname",
  "password": "at-least-8-chars",
  "firstName": "First",
  "lastName": "Last",
  "phoneNumber": "+85512345678"
}
```

Response `201`: the created user (same shape as `GET /users/me`, missing
optional fields are tolerated). After a successful registration the Route
Handler attempts `POST /auth/login` server-side with the same email/password so
the new account is signed in immediately. If that call fails, registration still
succeeds and the user can sign in manually.

### `POST /auth/logout` (authenticated, best effort)

Forwards the browser's cookies and bearer token to Spring Boot, clears the
`keystore_access_token` cookie, and forwards any upstream `Set-Cookie` clearing
the refresh cookie. Always returns `204`, even if Spring Boot is unreachable.

### `GET /users/me` (authenticated)

Response `200`:

```json
{
  "id": 1,
  "firstName": "Dara",
  "lastName": "Sok",
  "gender": "MALE",
  "email": "demo@keystore.dev",
  "phone": "+855 12 345 678",
  "dateOfBirth": "1996-04-12"
}
```

- `id` may be a number or string; the BFF normalizes it to a string.
- `gender` is `"MALE" | "FEMALE"` or `null`.
- `dateOfBirth` is an ISO calendar date (`YYYY-MM-DD`) or `null`.
- `phone` is the login identity and is read-only in the UI. The BFF also
  tolerates `phoneNumber` as an alias.

Response `401`: missing, expired, or invalid token.

### `PUT /users/me` (authenticated)

Request:

```json
{
  "firstName": "Dara",
  "lastName": "Sok",
  "gender": "MALE",
  "email": "demo@keystore.dev",
  "dateOfBirth": "1996-04-12"
}
```

- `phone` is not accepted/editable.
- `gender` and `dateOfBirth` may be `null`.
- Server-side validation: names required (≤ 50), valid email, `dateOfBirth` not
  in the future.

Response `200`: updated user (same shape as `GET /users/me`).

### `PUT /users/me/password` (authenticated)

Request:

```json
{
  "currentPassword": "current-secret",
  "newPassword": "new-secret-8+",
  "confirmPassword": "new-secret-8+"
}
```

- `newPassword` must be 8–72 characters, differ from `currentPassword`, and
  match `confirmPassword`.
- Current password is verified with the existing `PasswordEncoder` (BCrypt).
  Passwords are never logged or returned.

Response `204` on success.

Response `400` with a field error when the current password is wrong, for example:

```json
{
  "message": "Current password is incorrect",
  "fieldErrors": [
    { "field": "currentPassword", "reason": "Current password is incorrect" }
  ]
}
```

The BFF also accepts `fieldErrors` as an object, `errors` arrays, or Spring's
`"field: reason; field: reason"` validation message format, and maps them onto
the form fields. A `400` whose message mentions "current password" is attached
to `currentPassword` even when the backend uses the plain `ErrorResponse`
format.

### `GET /users/me/notification-preferences` (authenticated)

Response `200`:

```json
{
  "discountAndNewDrops": { "email": true, "push": true },
  "orderAndReturnUpdate": { "email": true, "push": true }
}
```

Missing channels default to `true` (checked), matching the UI default.

Requires a notification-preferences table/entity linked to the user on the
Spring Boot side.

### `PUT /users/me/notification-preferences` (authenticated)

Request/response body is the same shape as `GET`. Response `200` returns the
saved preferences; `204` is also accepted (the BFF echoes the submitted values).

## Next.js BFF Route Handlers

| Route | Methods | Upstream | Notes |
| --- | --- | --- | --- |
| `src/app/api/auth/login/route.ts` | `POST` | `POST /auth/login` | Sets httpOnly session cookie, forwards upstream cookies |
| `src/app/api/auth/register/route.ts` | `POST` | `POST /auth/register` then `POST /auth/login` | Creates account and signs in |
| `src/app/api/auth/logout/route.ts` | `POST` | `POST /auth/logout` | Clears session cookie |
| `src/app/api/account/profile/route.ts` | `GET`, `PUT` | `GET/PUT /users/me` | Zod validation, Bearer token from cookie |
| `src/app/api/account/password/route.ts` | `PUT` | `PUT /users/me/password` | Returns `204` |
| `src/app/api/account/notification-preferences/route.ts` | `GET`, `PUT` | `GET/PUT /users/me/notification-preferences` | Defaults checked |

BFF error body shape:

```json
{ "message": "Human readable message", "fieldErrors": { "email": "..." } }
```

### Security behavior

- **Cookie:** `keystore_access_token`, `HttpOnly`, `SameSite=Lax`, `Path=/`,
  `Secure` when `NODE_ENV=production`, max-age from `accessTokenExpiresIn`.
- **CSRF:** every mutating Route Handler (`POST`/`PUT`/`PATCH`/`DELETE`) checks
  that the `Origin` header host matches the request `Host`; otherwise `403`.
  SameSite=Lax provides a second layer.
- **401 handling:** the Route Handler clears the session cookie and returns
  `401`. The browser client then redirects to `/?auth=login&next=<current path>`
  where the existing header auth dialog opens. The account layout also calls
  `getCurrentUser()` and redirects to `/?auth=login` when null.
- **Middleware:** `src/middleware.ts` performs a fast cookie-presence check for
  `/account` and `/account/:path*`, redirecting to
  `/?auth=login&next=<path>` when the cookie is missing. It is not the
  authorization boundary.
- **Login/register UI:** unchanged. Only the submit call was redirected from
  Spring Boot to `/api/auth/login` and `/api/auth/register`.

## Mock upstream (`USE_MOCK_API=true`)

When `USE_MOCK_API=true` and the Spring Boot backend is not running, the auth and
account Route Handlers use an in-memory store in
`src/lib/api/mock-account.ts`. This flag is server-only and independent of
`NEXT_PUBLIC_USE_MOCKS` (which only affects catalog/content/admin data).

Demo account:

- Email: `demo@keystore.dev`
- Password: `keystore123`

You can also register a new account from `/register`. Mock state resets when the
Next.js server restarts.

## Spring Boot work still required (separate backend repo)

Because the Spring Boot service is not in this workspace, the following still
needs to be built on the backend side:

- Authenticated endpoints: `GET/PUT /users/me`, `PUT /users/me/password`,
  `GET/PUT /users/me/notification-preferences` (resolve the user from the
  authenticated principal, never from a request-supplied user id).
- Request DTO records with Jakarta Validation (`@NotBlank`, `@Email`, `@Past`,
  `@Size(min = 8)`), reusing the existing `@ControllerAdvice` `ErrorResponse`
  format.
- Password change must verify the current password with the existing
  `PasswordEncoder` (BCrypt); never log or return passwords.
- Notification preferences table/entity linked to the user, plus a
  Flyway/Liquibase migration if migrations are used. Defaults: all channels
  `true`.
- Backend tests for profile update and password change.
- `GET /users/me` should return `gender` and `dateOfBirth` in addition to the
  existing profile fields (the current `UserResponse` does not include them yet).

## Environment variables

| Variable | Scope | Default | Purpose |
| --- | --- | --- | --- |
| `API_BASE_URL` | server-only | `http://localhost:8080/api/v1` | Spring Boot base URL for Route Handlers and server components. Includes context path. |
| `USE_MOCK_API` | server-only | `false` | `"true"` uses the in-memory account upstream instead of Spring Boot. |
| `NEXT_PUBLIC_API_BASE_URL` | public | `http://localhost:8080/api/v1` | Existing catalog/admin client API base URL; not used by the account BFF. |

See `.env.example`.
