# AGENTS.md — KeyStore

Instructions for AI coding agents (Claude Code, Codex, Cursor, etc.) working in this repository. Read this file first. Claude Code users also get project agents in `.claude/agents/` and skills in `.claude/skills/`.

## 1. Project overview

KeyStore is a premium, minimalist mechanical keyboard storefront. This repository contains **the frontend only**. A Spring Boot backend is being built separately and does not exist yet, so every feature that needs data runs on typed mock data behind a service layer.

Scope of this repo: homepage, shop listing, product details, cart, login, register, and the admin dashboard (`/admin`).

Hard rules:

- Do **not** add a backend, database, ORM, Express server, API routes (`app/api`), server actions that persist data, or JWT/session logic.
- Do **not** call `fetch` from components. All data access goes through `src/services`.
- Do **not** import from `src/data` outside of `src/services/index.ts` and `src/data` itself.

## 2. Architecture

```
src/
├── app/            Routes (Next.js App Router). Thin: fetch via services, compose components.
│   ├── (store)/    Storefront route group with the public header/footer layout.
│   └── admin/      Admin route group with its own gate, sidebar, and dashboard pages.
├── components/
│   ├── ui/         shadcn-style primitives (Button, Input, Label, Badge, Select). No business logic.
│   ├── layout/     Header, footer, section heading.
│   ├── brand/      Logo.
│   ├── keyboard/   SVG keyboard renderer + the gray "photo stage" frame.
│   ├── home/       Homepage sections.
│   ├── product/    Card, grid, detail, colorway picker, quantity stepper.
│   ├── shop/       Filter + sort browser.
│   ├── cart/       Cart view.
│   ├── auth/       Auth form + shell.
│   └── admin/      Admin shell, session gate, overview, orders, inventory, customers.
├── hooks/          Client hooks (`use-cart` — context + localStorage).
├── services/       Contracts + Spring Boot placeholders + the mock/real switch.
├── data/           Mock data and mock service implementations. Isolated.
├── types/          Shared domain types (including `admin.ts`).
└── lib/            Pure helpers: cn, formatPrice/dates, env, color, keyboard layouts, admin labels.
```

Data flow:

```
page (server component) ──► services/index.ts ──► mock-services (data/)    when NEXT_PUBLIC_USE_MOCKS != "false"
                                             └──► services/api/*.api.ts    when NEXT_PUBLIC_USE_MOCKS == "false"
```

Pages are async server components that fetch through services and pass plain props to client components. Client components are used only for interaction (cart, filters, forms, menu). Admin pages are the exception: they are client components because the admin gate is client-side, so they load data through `adminService` after sign-in. Never fetch from components directly.

## 3. Technology stack

- Next.js 14 (App Router), React 18, TypeScript (`strict`)
- Tailwind CSS 3 with CSS-variable design tokens (`src/app/globals.css`)
- shadcn/ui conventions (`components.json`, `cva`, `cn`, Radix Slot)
- Lucide React icons
- Geist Sans via the `geist` package (self-hosted, no network at build time)

Do not add dependencies without a clear need. State management libraries, form libraries, and animation libraries are not needed for this scope.

## 4. Coding conventions

- TypeScript everywhere. No `any`. No `@ts-ignore`. Prefer `interface` for object shapes and `type` for unions.
- Files and folders: `kebab-case`. Components: `PascalCase` named exports. Hooks: `use-*.ts(x)`, exported as `useX`.
- Use the `@/` alias for imports from `src/`.
- Server components by default. Add `"use client"` only to files that need state, effects, or browser APIs, and keep those files small.
- Prices are numbers in USD major units. Format only with `formatPrice`.
- Merge class names with `cn()`. Colors come from tokens (`bg-background`, `text-muted-foreground`, `border-border`, `bg-stage`, `bg-ink`) — avoid raw hex in components. The only hex values live in mock colorway data.
- No duplicated UI: if a pattern appears twice, extract a component.
- Run `npm run typecheck && npm run lint && npm run build` before finishing any change.

## 5. Component guidelines

- Semantic HTML first: `header`, `nav`, `main`, `section` with `aria-labelledby`, `article`, `figure`, `dl`, real `ul/li` for lists.
- Every interactive element is a real `button` or `a`, keyboard reachable, with a visible focus ring (already provided by `ui/` primitives).
- Icon-only buttons need `aria-label`. Decorative icons get `aria-hidden="true"`.
- Form fields need a `<label htmlFor>`; errors use `role="alert"` and `aria-invalid` + `aria-describedby`.
- Live updates (cart count, filter result count) use `aria-live="polite"`.
- Motion: only subtle hover lifts/scales (≤ 500 ms). Respect `prefers-reduced-motion` (already handled globally).
- Responsive: design mobile-first; verify at 375, 768, 1280 px.
- Keyboard imagery is drawn by `KeyboardIllustration` (SVG). Wrap it in `KeyboardImage` for the gray stage. When real photography arrives, swap the internals of `KeyboardImage` for `next/image` and keep its props stable.

## 6. API integration rules

1. UI depends on the interfaces in `src/services/contracts.ts` only.
2. To add a capability: add types in `src/types` → extend an interface in `contracts.ts` → implement it in `src/data/mock-services.ts` → add a placeholder in `src/services/api/*.api.ts` that throws `NotImplementedError` with a `TODO(spring-boot)` comment → export it from `src/services/index.ts`.
3. Mock data lives in `src/data/*.ts` and is never imported by components or pages.
4. Real implementations will call `apiFetch` from `src/services/http.ts` using `NEXT_PUBLIC_API_BASE_URL`.
5. Keep DTO ↔ domain mapping inside `src/services/api`. Components only see types from `src/types`.
6. Authentication/session mechanics are undecided. Do not invent token storage. See `.claude/skills/spring-boot-integration/SKILL.md`.
7. The admin gate in `src/components/admin/admin-session.tsx` is a frontend-only demo. It keeps the mock admin in memory and is not a security boundary. Every admin endpoint must authorize server-side.

## 7. Development instructions

```bash
npm install
cp .env.example .env.local
npm run dev          # http://localhost:3000
npm run typecheck
npm run lint
npm run build && npm start
```

Admin dashboard: <http://localhost:3000/admin>. With mocks enabled, use `admin@keystore.dev` / `admin1234` (also shown on the login screen).

Checklist for any UI change: types pass, lint passes, build passes, keyboard-navigable, responsive at 375 px, no new raw colors, no direct `@/data` imports.

## 8. Claude Code assets

- Agents: `.claude/agents/frontend-developer.md`, `.claude/agents/ui-ux-reviewer.md`
- Skills: `.claude/skills/frontend-development`, `.claude/skills/ui-design`, `.claude/skills/spring-boot-integration`
