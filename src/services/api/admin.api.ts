import type {
  AdminCategory,
  AdminCategoryInput,
  AdminCustomer,
  AdminInventoryItem,
  AdminInventoryUpdate,
  AdminLoginPayload,
  AdminOrder,
  AdminOrderQuery,
  AdminOverview,
  AdminProduct,
  AdminProductInput,
  AdminSession,
  AdminVariant,
  AdminVariantInput,
  KeyboardLayout,
  OrderStatus,
  Product,
  SwitchType,
} from "@/types";
import type { AdminService } from "../contracts";
import { ApiError, apiFetch, NotImplementedError } from "../http";

/**
 * Spring Boot admin console service.
 *
 * Verified product/category endpoints (context path `/api/v1` is part of
 * `env.apiBaseUrl`):
 *   POST   /auth/login                             -> AuthResponse (public)
 *   GET    /products/admin?page=&size=             -> Page<ProductResponse> (ADMIN)
 *   POST   /products                               -> ProductResponse (ADMIN)
 *   PUT    /products/{productId}                   -> ProductResponse (ADMIN)
 *   DELETE /products/{productId}                   -> 204 (ADMIN)
 *   GET    /products/{productId}/variants          -> Page<VariantResponse> (ADMIN)
 *   POST   /products/{productId}/variants          -> VariantResponse (ADMIN)
 *   PATCH  /products/{productId}/variants/{id}     -> VariantResponse (ADMIN)
 *   DELETE /products/{productId}/variants/{id}     -> 204 (ADMIN, deactivates)
 *   GET    /categories                             -> CategoryResponse[] (public)
 *   POST   /categories                             -> CategoryResponse (ADMIN)
 *
 * Spring Security protects admin endpoints with a JWT bearer token. The admin
 * console keeps the access token only in memory for the current tab session;
 * it is never written to storage. The remaining admin endpoints (overview,
 * orders, customers, inventory) have no backend implementation yet.
 */

interface AdminAuthResponseDto {
  accessToken?: string;
}

interface ProductSpecDto {
  label?: string;
  value?: string;
}

interface ColorwayDto {
  id: number;
  name?: string | null;
  color?: string | null;
  imageUrl?: string | null;
}

interface ProductDto {
  id: number;
  slug: string;
  name: string;
  brand?: string | null;
  tagline?: string | null;
  description?: string | null;
  price: number;
  currency?: string | null;
  layout?: string | null;
  switchType?: string | null;
  colorways?: ColorwayDto[] | null;
  highlights?: string[] | null;
  specs?: ProductSpecDto[] | null;
  rating?: number | null;
  reviewCount?: number | null;
  badge?: string | null;
  status?: string | null;
  categoryId?: number | null;
  inStock?: boolean;
  featured?: boolean;
  stockQuantity?: number | null;
  images?: string[] | null;
}

interface VariantDto {
  id: number;
  sku: string;
  name?: string | null;
  color?: string | null;
  imageUrl?: string | null;
  layout?: string | null;
  switchType?: string | null;
  price: number;
  currency?: string | null;
  stock?: number | null;
  reserved?: number | null;
  active?: boolean;
}

interface CategoryDto {
  id: number;
  name: string;
  description?: string | null;
  slug: string;
  imageUrl?: string | null;
  isActive?: boolean;
}

interface PageDto<T> {
  content?: T[];
  last?: boolean;
  totalPages?: number;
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

const LAYOUT_TO_API: Record<KeyboardLayout, string> = {
  "60%": "SIXTY_PERCENT",
  "65%": "SIXTY_FIVE_PERCENT",
  "75%": "SEVENTY_FIVE_PERCENT",
  TKL: "TKL",
  "96%": "NINETY_SIX_PERCENT",
  "100%": "FULL_SIZE",
};

const SWITCH_FROM_API: Record<string, SwitchType> = {
  LINEAR: "Linear",
  TACTILE: "Tactile",
  CLICKY: "Clicky",
};

const SWITCH_TO_API: Record<SwitchType, string> = {
  Linear: "LINEAR",
  Tactile: "TACTILE",
  Clicky: "CLICKY",
};

const BADGE_FROM_API: Record<string, NonNullable<Product["badge"]>> = {
  NEW: "New",
  BESTSELLER: "Bestseller",
  LIMITED: "Limited",
};

const BADGE_TO_API: Record<NonNullable<Product["badge"]>, string> = {
  New: "NEW",
  Bestseller: "BESTSELLER",
  Limited: "LIMITED",
};

type AdminProductStatus = AdminProduct["status"];

const STATUS_FROM_API: Record<string, AdminProductStatus> = {
  DRAFT: "draft",
  ACTIVE: "active",
  ARCHIVED: "archived",
};

const STATUS_TO_API: Record<AdminProductStatus, string> = {
  draft: "DRAFT",
  active: "ACTIVE",
  archived: "ARCHIVED",
};

let adminAccessToken: string | null = null;

function requireToken(): string {
  if (!adminAccessToken) {
    throw new ApiError(401, "Your admin session has expired. Sign in again.");
  }
  return adminAccessToken;
}

function authenticatedInit(init: RequestInit = {}): RequestInit {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${requireToken()}`);
  return { ...init, headers };
}

function decodeJwtSubject(token: string): string | null {
  const segment = token.split(".")[1];
  if (!segment) return null;
  try {
    const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "=",
    );
    const payload: unknown = JSON.parse(atob(padded));
    if (
      typeof payload === "object" &&
      payload !== null &&
      "sub" in payload &&
      typeof (payload as { sub?: unknown }).sub === "string"
    ) {
      return (payload as { sub: string }).sub;
    }
    return null;
  } catch {
    return null;
  }
}

function mapLayout(value: string | null | undefined): KeyboardLayout | null {
  if (!value) return null;
  return LAYOUT_FROM_API[value.toUpperCase()] ?? null;
}

function layoutToApi(value: KeyboardLayout | null | undefined): string | null {
  return value ? LAYOUT_TO_API[value] : null;
}

function mapSwitch(value: string | null | undefined): SwitchType | null {
  if (!value) return null;
  return SWITCH_FROM_API[value.toUpperCase()] ?? null;
}

function switchToApi(value: SwitchType | null | undefined): string | null {
  return value ? SWITCH_TO_API[value] : null;
}

function mapBadge(
  value: string | null | undefined,
): Product["badge"] {
  if (!value) return undefined;
  return BADGE_FROM_API[value.toUpperCase()];
}

function mapStatus(value: string | null | undefined): AdminProductStatus {
  if (!value) return "draft";
  return STATUS_FROM_API[value.toUpperCase()] ?? "draft";
}

function mapProductDto(dto: ProductDto): AdminProduct {
  return {
    id: String(dto.id),
    slug: dto.slug,
    name: dto.name,
    brand: dto.brand ?? null,
    tagline: dto.tagline ?? null,
    description: dto.description ?? null,
    price: Number(dto.price ?? 0),
    currency: dto.currency ?? "USD",
    layout: mapLayout(dto.layout),
    switchType: mapSwitch(dto.switchType),
    categoryId: dto.categoryId != null ? String(dto.categoryId) : null,
    badge: mapBadge(dto.badge),
    status: mapStatus(dto.status),
    featured: Boolean(dto.featured),
    inStock: Boolean(dto.inStock),
    stockQuantity: Number(dto.stockQuantity ?? 0),
    highlights: Array.isArray(dto.highlights) ? dto.highlights : [],
    specs: (dto.specs ?? [])
      .filter(
        (spec): spec is Required<ProductSpecDto> =>
          typeof spec?.label === "string" && typeof spec?.value === "string",
      )
      .map((spec) => ({ label: spec.label, value: spec.value })),
    images: Array.isArray(dto.images) ? dto.images : [],
    colorways: (dto.colorways ?? []).map((colorway) => ({
      id: String(colorway.id),
      name: colorway.name?.trim() || `Colorway ${colorway.id}`,
      color: colorway.color ?? null,
      imageUrl: colorway.imageUrl ?? null,
    })),
    rating: Number(dto.rating ?? 0),
    reviewCount: Number(dto.reviewCount ?? 0),
  };
}

function mapVariantDto(productId: string, dto: VariantDto): AdminVariant {
  return {
    id: dto.id != null ? String(dto.id) : "",
    productId,
    sku: dto.sku,
    name: dto.name?.trim() || dto.sku,
    color: dto.color ?? null,
    imageUrl: dto.imageUrl ?? null,
    layout: mapLayout(dto.layout),
    switchType: mapSwitch(dto.switchType),
    price: Number(dto.price ?? 0),
    currency: dto.currency ?? "USD",
    stock: Number(dto.stock ?? 0),
    reserved: Number(dto.reserved ?? 0),
    active: Boolean(dto.active),
  };
}

function mapCategoryDto(dto: CategoryDto): AdminCategory {
  return {
    id: String(dto.id),
    name: dto.name,
    slug: dto.slug,
    description: dto.description ?? null,
    imageUrl: dto.imageUrl ?? null,
    isActive: Boolean(dto.isActive),
  };
}

function productInputToRequest(input: AdminProductInput): Record<string, unknown> {
  const categoryId = Number(input.categoryId);
  if (!Number.isFinite(categoryId)) {
    throw new Error("Choose a category for this product.");
  }
  return {
    name: input.name.trim(),
    brand: input.brand?.trim() || null,
    slug: input.slug.trim(),
    tagline: input.tagline?.trim() || null,
    description: input.description?.trim() || null,
    price: input.price,
    currency: input.currency?.trim().toUpperCase() || "USD",
    layout: layoutToApi(input.layout),
    switchType: switchToApi(input.switchType),
    categoryId,
    highlights: input.highlights
      .map((highlight) => highlight.trim())
      .filter(Boolean),
    specs: input.specs
      .map((spec) => ({ label: spec.label.trim(), value: spec.value.trim() }))
      .filter((spec) => spec.label && spec.value),
    images: input.images.map((image) => image.trim()).filter(Boolean),
    featured: input.featured,
    badge: input.badge ? BADGE_TO_API[input.badge] : null,
    status: STATUS_TO_API[input.status],
  };
}

function variantInputToRequest(input: AdminVariantInput): Record<string, unknown> {
  return {
    sku: input.sku.trim(),
    name: input.name?.trim() || null,
    color: input.color?.trim() || null,
    imageUrl: input.imageUrl?.trim() || null,
    keyboardLayout: layoutToApi(input.layout),
    switchType: switchToApi(input.switchType),
    price: input.price,
    currency: input.currency?.trim().toUpperCase() || "USD",
    stock: input.stock,
  };
}

async function fetchAllPages<T>(
  path: string,
  init: RequestInit,
): Promise<T[]> {
  const all: T[] = [];
  let page = 0;

  // Safety cap; paginates through Spring Data `Page` responses.
  while (page < 100) {
    const separator = path.includes("?") ? "&" : "?";
    const data = await apiFetch<PageDto<T>>(
      `${path}${separator}page=${page}&size=${PAGE_SIZE}`,
      init,
    );
    const content = Array.isArray(data.content) ? data.content : [];
    all.push(...content);

    if (
      data.last ||
      content.length === 0 ||
      page + 1 >= (data.totalPages ?? 0)
    ) {
      break;
    }
    page += 1;
  }

  return all;
}

export const adminApi: AdminService = {
  async signIn({ email, password }: AdminLoginPayload): Promise<AdminSession> {
    const trimmedEmail = email.trim().toLowerCase();
    const auth = await apiFetch<AdminAuthResponseDto>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: trimmedEmail, password }),
    });
    const token =
      typeof auth?.accessToken === "string" ? auth.accessToken.trim() : "";
    if (!token) {
      throw new ApiError(502, "The server returned an invalid login response.");
    }

    // Verify the account has the ADMIN role before opening the dashboard.
    try {
      await apiFetch<PageDto<ProductDto>>("/products/admin?page=0&size=1", {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 401 || error.status === 403)
      ) {
        throw new ApiError(
          403,
          "This account does not have administrator access.",
        );
      }
      throw error;
    }

    adminAccessToken = token;
    const subject = decodeJwtSubject(token);
    return {
      user: {
        id: subject ?? trimmedEmail,
        name: subject ?? trimmedEmail.split("@")[0] ?? "Admin",
        email: trimmedEmail,
        role: "admin",
      },
    };
  },

  signOut() {
    adminAccessToken = null;
  },

  async getOverview(): Promise<AdminOverview> {
    // TODO(spring-boot): backend has no admin overview endpoint yet.
    throw new NotImplementedError("adminApi.getOverview");
  },

  async listOrders(_query?: AdminOrderQuery): Promise<AdminOrder[]> {
    // TODO(spring-boot): backend has no admin orders endpoint yet.
    throw new NotImplementedError("adminApi.listOrders");
  },

  async getOrder(_id: string): Promise<AdminOrder | null> {
    // TODO(spring-boot): backend has no admin order detail endpoint yet.
    throw new NotImplementedError("adminApi.getOrder");
  },

  async updateOrderStatus(
    _id: string,
    _status: OrderStatus,
  ): Promise<AdminOrder> {
    // TODO(spring-boot): backend has no admin order status endpoint yet.
    throw new NotImplementedError("adminApi.updateOrderStatus");
  },

  async listCustomers(): Promise<AdminCustomer[]> {
    // TODO(spring-boot): backend has no admin customers endpoint yet.
    throw new NotImplementedError("adminApi.listCustomers");
  },

  async listInventory(): Promise<AdminInventoryItem[]> {
    // TODO(spring-boot): backend derives stock per variant; use listProducts.
    throw new NotImplementedError("adminApi.listInventory");
  },

  async updateInventory(
    _update: AdminInventoryUpdate,
  ): Promise<AdminInventoryItem> {
    // TODO(spring-boot): use variant/product endpoints from the products view.
    throw new NotImplementedError("adminApi.updateInventory");
  },

  async listProducts(): Promise<AdminProduct[]> {
    const dtos = await fetchAllPages<ProductDto>(
      "/products/admin",
      authenticatedInit(),
    );
    return dtos.map(mapProductDto);
  },

  async createProduct(input: AdminProductInput): Promise<AdminProduct> {
    const dto = await apiFetch<ProductDto>(
      "/products",
      authenticatedInit({
        method: "POST",
        body: JSON.stringify(productInputToRequest(input)),
      }),
    );
    return mapProductDto(dto);
  },

  async updateProduct(
    id: string,
    input: AdminProductInput,
  ): Promise<AdminProduct> {
    const dto = await apiFetch<ProductDto>(
      `/products/${encodeURIComponent(id)}`,
      authenticatedInit({
        method: "PUT",
        body: JSON.stringify(productInputToRequest(input)),
      }),
    );
    return mapProductDto(dto);
  },

  async deleteProduct(id: string): Promise<void> {
    await apiFetch<void>(
      `/products/${encodeURIComponent(id)}`,
      authenticatedInit({ method: "DELETE" }),
    );
  },

  async listVariants(productId: string): Promise<AdminVariant[]> {
    const dtos = await fetchAllPages<VariantDto>(
      `/products/${encodeURIComponent(productId)}/variants`,
      authenticatedInit(),
    );
    return dtos.map((dto) => mapVariantDto(productId, dto));
  },

  async createVariant(
    productId: string,
    input: AdminVariantInput,
  ): Promise<AdminVariant> {
    const payload = variantInputToRequest(input);
    const dto = await apiFetch<VariantDto>(
      `/products/${encodeURIComponent(productId)}/variants`,
      authenticatedInit({
        method: "POST",
        body: JSON.stringify(payload),
      }),
    );
    if (dto?.id != null) return mapVariantDto(productId, dto);

    // Some backend builds return the created variant before its generated ID is
    // assigned. Read it back from the verified list endpoint in that case.
    const dtos = await fetchAllPages<VariantDto>(
      `/products/${encodeURIComponent(productId)}/variants`,
      authenticatedInit(),
    );
    const created = dtos
      .map((item) => mapVariantDto(productId, item))
      .find((variant) => variant.sku === payload.sku && variant.active);
    if (!created) {
      throw new ApiError(
        502,
        "The variant was saved, but its details could not be loaded.",
      );
    }
    return created;
  },

  async updateVariant(
    productId: string,
    variantId: string,
    input: AdminVariantInput,
  ): Promise<AdminVariant> {
    const dto = await apiFetch<VariantDto>(
      `/products/${encodeURIComponent(productId)}/variants/${encodeURIComponent(variantId)}`,
      authenticatedInit({
        method: "PATCH",
        body: JSON.stringify(variantInputToRequest(input)),
      }),
    );
    return mapVariantDto(productId, dto);
  },

  async deactivateVariant(
    productId: string,
    variantId: string,
  ): Promise<void> {
    await apiFetch<void>(
      `/products/${encodeURIComponent(productId)}/variants/${encodeURIComponent(variantId)}`,
      authenticatedInit({ method: "DELETE" }),
    );
  },

  async listCategories(): Promise<AdminCategory[]> {
    const dtos = await apiFetch<CategoryDto[]>("/categories");
    return Array.isArray(dtos) ? dtos.map(mapCategoryDto) : [];
  },

  async createCategory(input: AdminCategoryInput): Promise<AdminCategory> {
    const dto = await apiFetch<CategoryDto>(
      "/categories",
      authenticatedInit({
        method: "POST",
        body: JSON.stringify({
          name: input.name.trim(),
          slug: input.slug.trim(),
          description: input.description?.trim() || null,
          imageUrl: input.imageUrl?.trim() || null,
        }),
      }),
    );
    return mapCategoryDto(dto);
  },
};
