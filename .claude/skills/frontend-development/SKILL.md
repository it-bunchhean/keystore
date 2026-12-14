---
name: frontend-development
description: Conventions and step-by-step recipes for building KeyStore frontend features in Next.js App Router with TypeScript, Tailwind, and shadcn-style components. Use when adding or changing pages, components, hooks, or client state in this repo.
---

# Frontend development — KeyStore

## When to use

Any task that creates or edits files under `src/app`, `src/components`, `src/hooks`, or `src/lib`.

## Project map (what lives where)

| Need | Place |
| --- | --- |
| A route | `src/app/<route>/page.tsx` (async server component) |
| An admin route | `src/app/admin/...` (client component, gated by `AdminShell`) |
| Page-specific UI | `src/components/<feature>/` |
| Generic primitive | `src/components/ui/` (shadcn style) |
| Client state shared across routes | `src/hooks/use-*.tsx` with a provider in `app/layout.tsx` |
| Pure helper | `src/lib/*.ts` |
| Domain type | `src/types/*.ts`, re-exported in `src/types/index.ts` |
| Data access | `src/services` (never `src/data` directly) |

## Recipe: add a page

1. Create `src/app/<route>/page.tsx` as an **async server component**.
2. Export `metadata` (or `generateMetadata` for dynamic routes). Use the layout's title template — set only `title: "Cart"`, not "Cart — KeyStore".
3. Fetch with `await productService.list()` etc. from `@/services`.
4. Wrap content in `<div className="container pb-24 pt-12 sm:pt-20">` and use one `<h1>`.
5. Pass plain serializable props into client components.
6. For dynamic routes add `generateStaticParams` and call `notFound()` for missing records.

Admin pages are the exception: they are client components because the admin session gate is client-side. Keep the page file thin and load data through `adminService` inside the view after the gate passes. Never fetch from a component directly.

```tsx
// src/app/example/page.tsx
import type { Metadata } from "next";
import { productService } from "@/services";

export const metadata: Metadata = { title: "Example" };

export default async function ExamplePage() {
  const products = await productService.list({ featuredOnly: true });
  return (
    <div className="container pb-24 pt-12 sm:pt-20">
      <h1 className="text-4xl font-medium tracking-tightest">Example</h1>
      {/* <ExampleView products={products} /> */}
    </div>
  );
}
```

## Recipe: add a component

1. Name the file in kebab-case, export a PascalCase function (named export).
2. Props: an explicit `interface XProps`. Accept `className?: string` for layout primitives and merge with `cn()`.
3. Keep it server-compatible unless it needs state/effects/browser APIs.
4. If a similar block exists elsewhere, extract and reuse it instead of copying.
5. Use tokens, not raw colors. Use Lucide icons at `size-4`/`size-5` and mark decorative ones `aria-hidden`.

## Recipe: add a UI primitive (shadcn style)

- Place in `src/components/ui/`.
- Use `class-variance-authority` for variants, `forwardRef` for DOM elements, and `asChild` with `@radix-ui/react-slot` when the element must render as a link.
- Include focus-visible ring and disabled styles. See `button.tsx` for the reference implementation.
- If you need a new Radix primitive (dialog, select), install only that package.

## Client state rules

- Cart lives in `useCart()` (context + `localStorage`, key `keystore.cart.v1`). Mutations: `addItem`, `setQuantity`, `removeItem`, `clear`. Quantity is clamped to 1–10.
- Always check `hydrated` before rendering anything derived from persisted state to avoid hydration mismatches (see `SiteHeader` and `CartView`).
- Wrap `localStorage` access in `try/catch`.
- Do not introduce a state library for this scope.

## Forms

- Controlled inputs, `noValidate` on the form, validation in a pure function that returns a field-error map.
- Each field: `Label` with `htmlFor`, `Input` with `id`, error with `role="alert"`, `aria-invalid` and `aria-describedby` when invalid.
- Submit through a service (`authService.login`). Handle failure with a visible, polite message. Disable the submit button while pending.

## TypeScript rules

- `strict` is on. No `any`, no non-null assertions on data from services, no `@ts-ignore`.
- Narrow unknown data (`localStorage`, `JSON.parse`) before use.
- Derive types from data where useful (`satisfies`, `keyof typeof`).

## Verification (always)

```bash
npm run typecheck
npm run lint
npm run build
```

Then, in the browser: tab through the new UI, check 375 px width, and confirm no console errors.

## Anti-patterns

- Importing from `@/data/*` in a component or page.
- `fetch()` inside a component.
- Adding `app/api/*` routes, a database, or auth tokens.
- Large client components wrapping mostly static markup.
- Re-implementing a button, badge, or section heading that already exists.
