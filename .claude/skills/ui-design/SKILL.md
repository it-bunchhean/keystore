---
name: ui-design
description: The KeyStore visual design system — premium minimalist look inspired by the AeryBoard reference (white/off-white, black type, large product stage, thin borders, subtle shadows). Use when designing or restyling any page, section, or component, or when reviewing visual consistency.
---

# UI design — KeyStore

The brand feels like a quiet, well-lit product studio: lots of white, one confident black, large gray "photo stages" for the product, and almost no decoration.

## Principles

1. **Whitespace is the design.** Sections are separated by generous space, not by lines or color blocks.
2. **The product is the hero.** Keyboards sit on a large neutral gray stage (`bg-stage`) and are the biggest thing on the screen.
3. **Black and white only**, with product colors as the only color on the page.
4. **Quiet interaction.** Hover = a small lift, slight scale, or border darkening. Nothing bounces, glows, or slides in.
5. **Avoid:** gradients, glassmorphism, neon colors, heavy shadows, rounded-everything, generic ecommerce banners, badges in bright colors.

## Tokens

Defined in `src/app/globals.css`, exposed in `tailwind.config.ts`.

| Token | Use |
| --- | --- |
| `background` / `foreground` | Page and text |
| `surface` | Off-white wells (icon chips, secondary fills) |
| `stage` | Gray photo stage behind keyboards |
| `ink` | Near-black dark section (final CTA) |
| `muted-foreground` | Secondary copy (≈ 6:1 contrast on white) |
| `border` / `input` | Hairlines (`border-border`) and field outlines |
| `shadow-soft` | Resting cards: `0 1px 2px` + soft spread |
| `shadow-lift` | Hover state for cards |
| `tracking-tightest` | Display headings (`-0.035em`) |
| `--radius` | 0.75 rem; cards `rounded-xl`, controls `rounded-lg` |

## Typography

- Font: Geist Sans (`font-sans`). No second family.
- Display (hero): `text-5xl sm:text-6xl lg:text-7xl font-medium tracking-tightest leading-[1.02]`
- Section heading: `text-4xl sm:text-5xl font-medium tracking-tightest leading-[1.08]` — use `<SectionHeading />`.
- Body / supporting: `text-sm sm:text-base text-muted-foreground leading-relaxed`, max width ≈ `max-w-lg`, centered, `text-balance`.
- Eyebrow / labels: `text-[11px] uppercase tracking-[0.14em] font-medium text-muted-foreground`.
- Product name: `text-sm font-medium`; price/meta: `text-xs text-muted-foreground`.
- Weights: 400 and 500 only. Avoid bold.

## Layout & spacing

- Container: `container` (max 1280 px, 24 px gutters).
- Homepage rhythm: sections start with `pt-28 sm:pt-40`.
- Inner pages: `pb-24 pt-12 sm:pt-20`.
- Grids: products `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`, gap `gap-x-5 gap-y-10`.
- Heading → content gap: `mt-14`.

## Components

- **Photo stage**: `KeyboardImage` — gray `bg-stage`, keyboard at ~84 % width, soft drop shadow, tilted ("studio") or flat. Squares in cards (`aspect-square`), wide in hero (`aspect-[16/8]`).
- **Product card**: image → name + `price · layout` on the left, black square icon button on the right. Badge top-left on the image (black pill; outlined "Sold out").
- **Feature card**: 1 px border, `shadow-soft`, icon chip (`bg-surface`) top-left, title + 2-line description bottom-left, min-height 14 rem.
- **Buttons**: primary = solid near-black; secondary = 1 px outline; both `rounded-lg`, `h-10` (`h-12` for hero CTAs). Pressed state `scale-[0.98]`.
- **Chips / filters**: pill, 1 px border; active = filled black.
- **Dark CTA band**: `bg-ink text-background`, two columns, product on the right, no gradient.
- **Header**: 3-column grid — menu button (left), centered wordmark, cart + "Login / Register" (right). No bottom border until needed.

## Motion

- Duration 200–500 ms, `ease-out`. Properties: `transform`, `box-shadow`, `border-color`, `background-color`, `opacity`.
- Card hover: `-translate-y-0.5` + `shadow-lift`; product image `scale-105` inside an `overflow-hidden` frame.
- Never animate layout on load. `prefers-reduced-motion` is already neutralized globally.

## Responsive behavior

- Design at 375 px first. Hero heading scales 5xl → 7xl. Feature cards become a horizontal snap scroller below `lg`.
- Header hides the "Login / Register" button below `sm`; the link moves into the menu.
- Product detail: stacked on mobile; two columns from `lg` with a sticky purchase panel.

## Accessibility baseline

- Body text ≥ 4.5:1 contrast. Don't use `muted-foreground` below 12 px for essential info.
- Touch targets ≥ 36 px. Focus ring is always visible (`ring-2 ring-ring ring-offset-2`).
- Don't convey state with color alone (selected colorway also shows a check; sold-out shows text).

## Adding imagery

Keyboards are SVG illustrations (`KeyboardIllustration`). To add a new colorway, add an object to `src/data/products.ts` with `case`, `keys`, `modifiers`, `accent`, `legend` hex values. To add a layout, add key rows to `src/lib/keyboard-layouts.ts` (rows must sum to the layout width). For real photography, replace the internals of `KeyboardImage` with `next/image` and keep the `bg-stage` frame and aspect ratios.
