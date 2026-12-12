# KeyStore

A premium, minimalist mechanical keyboard storefront built with Next.js. Visual direction is modeled on the AeryBoard reference: white and off-white surfaces, black type, large product stages, hairline borders, and restrained motion.

> **Frontend only.** The backend will be a separate Spring Boot service. This repository ships with typed mock data behind a service layer so the API can be connected later without touching UI code.

## Features

- Homepage: minimal navigation, hero, brand introduction, feature cards, featured collection, testimonials, final CTA, footer
- Shop: filter by layout and switch type, sort by price or rating, empty state
- Product details: colorway picker (live preview), quantity, add to cart, highlights, specs, related products, sold-out handling
- Cart: persisted in `localStorage`, quantity stepper, remove/clear, shipping threshold, order summary
- Login and Register: client-side validation, accessible errors, show/hide password
- Responsive, keyboard accessible, semantic HTML, reduced-motion friendly
- AI-agent friendly: `AGENTS.md`, two Claude Code agents, three Claude Code skills

## Tech stack

Next.js 14 (App Router) · React 18 · TypeScript (strict) · Tailwind CSS 3 · shadcn/ui conventions · Lucide React · Geist Sans

## Getting started

Requirements: Node.js 18.18+ (tested on Node 22) and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (`next/core-web-vitals`) |
| `npm run typecheck` | TypeScript, no emit |

## Environment configuration

Copy `.env.example` to `.env.local`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_USE_MOCKS` | `true` | `true` uses `src/data` mocks; `false` uses the Spring Boot API placeholders |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:8080/api` | Base URL of the Spring Boot backend |

Never commit `.env*` files with secrets (they are git-ignored).

## Folder structure

```text
keystore/
├── .claude/
│   ├── agents/
│   │   ├── frontend-developer.md
│   │   └── ui-ux-reviewer.md
│   └── skills/
│       ├── frontend-development/SKILL.md
│       ├── ui-design/SKILL.md
│       └── spring-boot-integration/SKILL.md
├── public/
├── src/
│   ├── app/                 Routes: /, /shop, /shop/[slug], /cart, /login, /register
│   ├── components/
│   │   ├── ui/              Button, Input, Label, Badge
│   │   ├── layout/          Header, footer, section heading
│   │   ├── brand/           Logo
│   │   ├── keyboard/        SVG keyboard renderer and photo stage
│   │   ├── home/ product/ shop/ cart/ auth/
│   ├── hooks/               use-cart (context + localStorage)
│   ├── services/            contracts, API placeholders, mock/real switch
│   ├── data/                mock products, testimonials, mock services
│   ├── types/               shared domain types
│   └── lib/                 utils, env, formatting, color, keyboard layouts
├── AGENTS.md
├── README.md
├── components.json
├── tailwind.config.ts
└── package.json
```

## Architecture in one minute

Pages are async server components that fetch through `@/services`. The services module exports implementations of the interfaces in `src/services/contracts.ts`, selected by `NEXT_PUBLIC_USE_MOCKS`. Components never import mock data directly, so replacing mocks with the real API requires no UI changes.

## Product photography

Each product lists its photography in the `images` array on the `Product` type (`src/data/products.ts`), using paths relative to `/public`. `KeyboardImage` renders the first image as the primary photo and falls back to the SVG illustration in `src/components/keyboard/keyboard-illustration.tsx` when a product has no photos. To add imagery, drop the files into `public/uploads/` and reference them from the product; keep the gray `bg-stage` frame and aspect ratios so cards stay aligned.

## Connecting the Spring Boot backend

1. Agree on the API contract with the backend team (suggested endpoints are listed in `.claude/skills/spring-boot-integration/SKILL.md`).
2. Implement `apiFetch` in `src/services/http.ts`.
3. Implement the methods in `src/services/api/products.api.ts`, `content.api.ts`, and `auth.api.ts` (each currently throws `NotImplementedError` with a `TODO(spring-boot)` note). Map backend DTOs to the types in `src/types` inside these files.
4. Decide the authentication mechanism with the backend team before adding any session or token handling.
5. Set in `.env.local`:
   ```bash
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api
   NEXT_PUBLIC_USE_MOCKS=false
   ```
6. Make sure the backend is reachable during `next build` (the product pages are statically generated), or remove `generateStaticParams` from `src/app/shop/[slug]/page.tsx`.
7. Configure CORS on the backend if the browser will call it directly.

Not implemented on purpose: checkout/orders, cart sync, authentication sessions. The checkout button is disabled until the backend exists.

## Working with AI agents

- `AGENTS.md` describes architecture, conventions, and API rules for any coding agent.
- In Claude Code, use the `frontend-developer` agent to build features and the `ui-ux-reviewer` agent for read-only design and accessibility audits.
- Skills in `.claude/skills/` hold the detailed playbooks for frontend work, visual design, and Spring Boot integration.

## License

Private project. Add a license before publishing.
