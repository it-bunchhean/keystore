import { shade } from "@/lib/color";
import type {
  Colorway,
  KeyboardLayout,
  Product,
  ProductQuery,
  ProductSort,
  SwitchType,
} from "@/types";
import type { ProductService } from "../contracts";
import { ApiError, apiFetch } from "../http";

/**
 * Real Spring Boot product service.
 *
 * Verified endpoints (context path `/api/v1` is part of `env.apiBaseUrl`):
 *   GET /products?page=&size=   -> Spring `Page<ProductResponse>` (ACTIVE only)
 *   GET /products/{slug}        -> `ProductResponse` (ACTIVE only, 404 otherwise)
 *
 * The list endpoint only exposes pagination/sorting; layout, switch and
 * featured filters from `ProductQuery` are applied after mapping the page.
 */

interface ProductSpecDto {
  label: string;
  value: string;
}

interface ColorwayDto {
  id: number;
  name: string;
  color: string | null;
  imageUrl: string | null;
}

interface ProductDto {
  id: number;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  price: number;
  currency: string | null;
  layout: string | null;
  switchType: string | null;
  colorways: ColorwayDto[] | null;
  highlights: string[] | null;
  specs: ProductSpecDto[] | null;
  rating: number | null;
  reviewCount: number | null;
  badge: string | null;
  inStock: boolean;
  featured: boolean;
  stockQuantity: number | null;
  images: string[] | null;
}

interface PageDto<T> {
  content: T[];
  last: boolean;
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
}

const PAGE_SIZE = 100;

const LAYOUT_FROM_API: Record<string, KeyboardLayout> = {
  SIXTY_PERCENT: "60%",
  SIXTY_FIVE_PERCENT: "65%",
  SEVENTY_FIVE_PERCENT: "75%",
  TKL: "TKL",
  NINETY_SIX_PERCENT: "96%",
  FULL_SIZE: "100%",
};

const SWITCH_FROM_API: Record<string, SwitchType> = {
  LINEAR: "Linear",
  TACTILE: "Tactile",
  CLICKY: "Clicky",
};

const BADGE_FROM_API: Record<string, NonNullable<Product["badge"]>> = {
  NEW: "New",
  BESTSELLER: "Bestseller",
  LIMITED: "Limited",
};

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Neutral fallback used when the backend has no active variants. */
const FALLBACK_COLORWAY: Colorway = {
  id: "standard",
  name: "Standard",
  case: "#f4f2ee",
  keys: "#f7f6f3",
  modifiers: "#e3e0da",
  accent: "#d9482b",
  legend: "#1a1a1a",
};

function normalizeHex(value: string): string | null {
  const trimmed = value.trim();
  if (!HEX_COLOR.test(trimmed)) return null;
  if (trimmed.length === 4) {
    const [r, g, b] = trimmed.slice(1).split("");
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return trimmed.toLowerCase();
}

function readableLegend(hex: string): string {
  const value = hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((start) =>
    parseInt(value.slice(start, start + 2), 16),
  );
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#1a1a1a" : "#ededed";
}

function mapColorway(dto: ColorwayDto): Colorway {
  const base = dto.color ? normalizeHex(dto.color) : null;
  if (!base) {
    return {
      ...FALLBACK_COLORWAY,
      id: String(dto.id),
      name: dto.name?.trim() || `Colorway ${dto.id}`,
    };
  }
  return {
    id: String(dto.id),
    name: dto.name?.trim() || `Colorway ${dto.id}`,
    case: base,
    keys: shade(base, 12),
    modifiers: shade(base, -18),
    accent: shade(base, -34),
    legend: readableLegend(base),
  };
}

function mapLayout(value: string | null): KeyboardLayout {
  if (!value) return "65%";
  return LAYOUT_FROM_API[value.toUpperCase()] ?? "65%";
}

function mapSwitch(value: string | null): SwitchType {
  if (!value) return "Linear";
  return SWITCH_FROM_API[value.toUpperCase()] ?? "Linear";
}

function mapBadge(value: string | null): Product["badge"] {
  if (!value) return undefined;
  return BADGE_FROM_API[value.toUpperCase()];
}

export function mapProductDto(dto: ProductDto): Product {
  const colorways =
    dto.colorways && dto.colorways.length > 0
      ? dto.colorways.map(mapColorway)
      : [FALLBACK_COLORWAY];

  return {
    id: String(dto.id),
    slug: dto.slug,
    name: dto.name,
    tagline: dto.tagline ?? "",
    description: dto.description ?? "",
    price: Number(dto.price),
    layout: mapLayout(dto.layout),
    switchType: mapSwitch(dto.switchType),
    images: dto.images ?? [],
    colorways,
    highlights: dto.highlights ?? [],
    specs: (dto.specs ?? []).filter(
      (spec) => spec && typeof spec.label === "string",
    ),
    rating: Number(dto.rating ?? 0),
    reviewCount: Number(dto.reviewCount ?? 0),
    badge: mapBadge(dto.badge),
    inStock: Boolean(dto.inStock),
    featured: Boolean(dto.featured),
  };
}

function sortProducts(products: Product[], sort?: ProductSort): Product[] {
  switch (sort) {
    case "price-asc":
      return [...products].sort((a, b) => a.price - b.price);
    case "price-desc":
      return [...products].sort((a, b) => b.price - a.price);
    case "rating":
      return [...products].sort((a, b) => b.rating - a.rating);
    default:
      return products;
  }
}

function applyQuery(products: Product[], query: ProductQuery = {}): Product[] {
  const filtered = products.filter((product) => {
    if (query.layout && product.layout !== query.layout) return false;
    if (query.switchType && product.switchType !== query.switchType) return false;
    if (query.featuredOnly && !product.featured) return false;
    return true;
  });
  return sortProducts(filtered, query.sort);
}

async function fetchAllProducts(): Promise<ProductDto[]> {
  const all: ProductDto[] = [];
  let page = 0;

  // Safety cap; the catalog is small, but avoid an infinite loop on bad data.
  while (page < 100) {
    const data = await apiFetch<PageDto<ProductDto>>(
      `/products?page=${page}&size=${PAGE_SIZE}`,
    );
    const content = Array.isArray(data.content) ? data.content : [];
    all.push(...content);

    if (data.last || content.length === 0 || page + 1 >= (data.totalPages ?? 1)) {
      break;
    }
    page += 1;
  }

  return all;
}

export const productsApi: ProductService = {
  async list(query) {
    const dtos = await fetchAllProducts();
    return applyQuery(dtos.map(mapProductDto), query);
  },

  async getBySlug(slug) {
    try {
      const dto = await apiFetch<ProductDto>(
        `/products/${encodeURIComponent(slug)}`,
      );
      return mapProductDto(dto);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  },
};
