# KeyStore

A premium, minimalist mechanical keyboard storefront built with Next.js. Visual direction is modeled on the AeryBoard reference: white and off-white surfaces, black type, large product stages, hairline borders, and restrained motion.

> **Frontend only.** The backend will be a separate Spring Boot service. This repository ships with typed mock data behind a service layer so the API can be connected later without touching UI code.

## Features

- Homepage: minimal navigation, hero, brand introduction, feature cards, featured collection, testimonials, final CTA, footer
- Shop: filter by layout and switch type, sort by price or rating, empty state
- Product details: colorway picker (live preview), quantity, add to cart, highlights, specs, related products, sold-out handling
- Cart: persisted in `localStorage`, quantity stepper, remove/clear, shipping threshold, order summary
- Login and Register: client-side validation, accessible errors, show/hide password
- Admin dashboard at `/admin`: admin-only gate, store overview with KPIs and a revenue chart, order processing, inventory editing, and a customer directory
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
