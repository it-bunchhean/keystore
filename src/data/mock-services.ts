import type {
  AdminService,
  ContentService,
  ProductService,
} from "@/services/contracts";
import type {
  AdminCategory,
  AdminCategoryInput,
  AdminInventoryItem,
  AdminOrder,
  AdminOverview,
  AdminProduct,
  AdminProductInput,
  AdminTopProduct,
  AdminVariant,
  AdminVariantInput,
  OrderStatus,
  Product,
  ProductQuery,
} from "@/types";
import { ADMIN_DEMO_EMAIL, ADMIN_DEMO_PASSWORD } from "@/lib/admin";
import {
  seedCustomers,
  seedInventory,
  seedOrders,
  seedRevenueSeries,
} from "./admin";
import { products } from "./products";
import { testimonials } from "./testimonials";

/** Simulates network latency so loading states can be exercised. */
const delay = (ms = 250) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function applyQuery(items: Product[], query: ProductQuery = {}): Product[] {
  let result = items.filter((product) => {
    if (query.layout && product.layout !== query.layout) return false;
    if (query.switchType && product.switchType !== query.switchType) return false;
    if (query.featuredOnly && !product.featured) return false;
    return true;
  });

  switch (query.sort) {
    case "price-asc":
      result = [...result].sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      result = [...result].sort((a, b) => b.price - a.price);
      break;
    case "rating":
      result = [...result].sort((a, b) => b.rating - a.rating);
      break;
    default:
      break;
  }

  return result;
}

export const mockProductService: ProductService = {
  async list(query) {
    await delay();
    return applyQuery(products, query);
  },

  async getBySlug(slug) {
    await delay();
    return products.find((product) => product.slug === slug) ?? null;
  },
};

export const mockContentService: ContentService = {
  async getTestimonials() {
    await delay();
    return testimonials;
  },
};

/* -------------------------------------------------------------------------- */
/* Admin                                                                      */
/* -------------------------------------------------------------------------- */

// Mutable copies so the dashboard can demo order/inventory updates without a
// backend. They reset whenever the module (or browser tab) reloads.
const adminOrders: AdminOrder[] = seedOrders.map((order) => ({
  ...order,
  items: order.items.map((line) => ({ ...line })),
}));

const adminInventory: AdminInventoryItem[] = seedInventory.map((item) => ({ ...item }));

const BILLABLE_STATUSES: OrderStatus[] = ["paid", "packing", "shipped", "delivered"];

function latestFirst(a: AdminOrder, b: AdminOrder): number {
  return Date.parse(b.placedAt) - Date.parse(a.placedAt);
}

function topProductsFromOrders(orders: AdminOrder[]): AdminTopProduct[] {
  const totals = new Map<string, AdminTopProduct>();

  orders.forEach((order) => {
    order.items.forEach((line) => {
      const current = totals.get(line.productId) ?? {
        productId: line.productId,
        name: line.productName,
        unitsSold: 0,
        revenue: 0,
      };
      current.unitsSold += line.quantity;
      current.revenue += line.unitPrice * line.quantity;
      totals.set(line.productId, current);
    });
  });

  return [...totals.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 4);
}

function cloneCategory(category: AdminCategory): AdminCategory {
  return { ...category };
}

function cloneVariant(variant: AdminVariant): AdminVariant {
  return { ...variant };
}

function cloneAdminProduct(product: AdminProduct): AdminProduct {
  return {
    ...product,
    highlights: [...product.highlights],
    specs: product.specs.map((spec) => ({ ...spec })),
    images: [...product.images],
    colorways: product.colorways.map((colorway) => ({ ...colorway })),
  };
}

const mockAdminCategories: AdminCategory[] = [
  {
    id: "1",
    name: "Keyboards",
    slug: "keyboards",
    description: "Premium mechanical keyboards.",
    imageUrl: null,
    isActive: true,
  },
];

const mockVariantsByProductId = new Map<string, AdminVariant[]>();

const mockAdminProducts: AdminProduct[] = products.map((product, productIndex) => {
  const inventory = seedInventory.find((item) => item.productId === product.id);
  const stock = inventory?.stock ?? 0;
  const productVariants: AdminVariant[] = product.colorways.map(
    (colorway, index) => ({
      id: `${product.id}-variant-${index + 1}`,
      productId: product.id,
      sku: `KS-${product.slug.toUpperCase().replace(/[^A-Z0-9]+/g, "-")}-${index + 1}`,
      name: colorway.name,
      color: colorway.case,
      imageUrl: null,
      layout: product.layout,
      switchType: product.switchType,
      price: product.price,
      currency: "USD",
      stock: index === 0 ? stock : 0,
      reserved: 0,
      active: true,
    }),
  );
  mockVariantsByProductId.set(product.id, productVariants);

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    brand: "KeyStore",
    tagline: product.tagline,
    description: product.description,
    price: product.price,
    currency: "USD",
    layout: product.layout,
    switchType: product.switchType,
    categoryId: "1",
    badge: product.badge,
    status: inventory?.status ?? "draft",
    featured: product.featured,
    inStock: stock > 0,
    stockQuantity: stock,
    highlights: [...product.highlights],
    specs: product.specs.map((spec) => ({ ...spec })),
    images: [...product.images],
    colorways: product.colorways.map((colorway) => ({
      id: colorway.id,
      name: colorway.name,
      color: colorway.case,
      imageUrl: null,
    })),
    rating: product.rating,
    reviewCount: product.reviewCount,
  };
});

let nextMockProductId = mockAdminProducts.length + 1;
let nextMockVariantId = 1000;
let nextMockCategoryId = mockAdminCategories.length + 1;

function findMockProduct(productId: string): AdminProduct {
  const product = mockAdminProducts.find((item) => item.id === productId);
  if (!product) throw new Error("That product could not be found.");
  return product;
}

function refreshMockProductStock(product: AdminProduct): void {
  const variants = mockVariantsByProductId.get(product.id) ?? [];
  const stock = variants
    .filter((variant) => variant.active)
    .reduce((total, variant) => total + Math.max(0, variant.stock - variant.reserved), 0);
  product.stockQuantity = stock;
  product.inStock = stock > 0;
}

function applyProductInput(
  product: AdminProduct,
  input: AdminProductInput,
): void {
  if (!mockAdminCategories.some((category) => category.id === input.categoryId)) {
    throw new Error("That category could not be found.");
  }
  product.name = input.name.trim();
  product.brand = input.brand?.trim() || null;
  product.slug = input.slug.trim();
  product.tagline = input.tagline?.trim() || null;
  product.description = input.description?.trim() || null;
  product.price = input.price;
  product.currency = input.currency?.trim().toUpperCase() || "USD";
  product.layout = input.layout ?? null;
  product.switchType = input.switchType ?? null;
  product.categoryId = input.categoryId;
  product.highlights = input.highlights
    .map((highlight) => highlight.trim())
    .filter(Boolean);
  product.specs = input.specs.map((spec) => ({
    label: spec.label.trim(),
    value: spec.value.trim(),
  }));
  product.images = input.images.map((image) => image.trim()).filter(Boolean);
  product.featured = input.featured;
  product.badge = input.badge ?? undefined;
  product.status = input.status;
}

function applyVariantInput(
  variant: AdminVariant,
  input: AdminVariantInput,
): void {
  variant.sku = input.sku.trim();
  variant.name = input.name?.trim() || input.color?.trim() || variant.sku;
  variant.color = input.color?.trim() || null;
  variant.imageUrl = input.imageUrl?.trim() || null;
  variant.layout = input.layout ?? null;
  variant.switchType = input.switchType ?? null;
  variant.price = input.price;
  variant.currency = input.currency?.trim().toUpperCase() || "USD";
  variant.stock = input.stock;
}

function assertUniqueMockSku(sku: string, exceptId?: string): void {
  for (const variants of mockVariantsByProductId.values()) {
    if (
      variants.some(
        (variant) => variant.id !== exceptId && variant.sku === sku,
      )
    ) {
      throw new Error("That variant SKU is already in use.");
    }
  }
}

export const mockAdminService: AdminService = {
  async signIn({ email, password }) {
    await delay(450);
    const normalized = email.trim().toLowerCase();
    if (normalized !== ADMIN_DEMO_EMAIL || password !== ADMIN_DEMO_PASSWORD) {
      throw new Error("Incorrect email or password. This area is for store admins only.");
    }
    return {
      user: {
        id: "admin-1",
        name: "Store Admin",
        email: ADMIN_DEMO_EMAIL,
        role: "admin",
      },
    };
  },

  signOut() {
    // The mock admin session lives in React state only.
  },

  async getOverview(): Promise<AdminOverview> {
    await delay(300);

    const billable = adminOrders.filter((order) => BILLABLE_STATUSES.includes(order.status));
    const revenue = billable.reduce((total, order) => total + order.total, 0);
    const averageOrder = billable.length ? revenue / billable.length : 0;
    const lowStock = adminInventory
      .filter((item) => item.stock <= item.lowStockThreshold)
      .sort((a, b) => a.stock - b.stock);

    return {
      kpis: [
        {
          id: "revenue",
          label: "Revenue",
          value: revenue,
          format: "currency",
          change: 12.4,
          changeLabel: "vs. previous 30 days",
          hint: "Paid, packed, shipped and delivered orders",
          href: "/admin/orders",
        },
        {
          id: "orders",
          label: "Orders",
          value: adminOrders.length,
          format: "number",
          change: 8.1,
          changeLabel: "vs. previous 30 days",
          hint: `${adminOrders.filter((order) => order.status === "pending").length} awaiting payment`,
          href: "/admin/orders",
        },
        {
          id: "customers",
          label: "Customers",
          value: seedCustomers.length,
          format: "number",
          change: 4.6,
          changeLabel: "vs. previous 30 days",
          hint: `${seedCustomers.filter((customer) => customer.status === "vip").length} VIP accounts`,
          href: "/admin/customers",
        },
        {
          id: "average-order",
          label: "Avg. order value",
          value: averageOrder,
          format: "currency",
          change: -2.3,
          changeLabel: "vs. previous 30 days",
          hint: "Average across paid orders",
          href: "/admin/orders",
        },
      ],
      revenueSeries: seedRevenueSeries,
      recentOrders: [...adminOrders].sort(latestFirst).slice(0, 5),
      lowStock,
      topProducts: topProductsFromOrders(billable),
    };
  },

  async listOrders(query = {}) {
    await delay(250);
    const search = query.search?.trim().toLowerCase() ?? "";

    return adminOrders
      .filter((order) => {
        if (query.status && query.status !== "all" && order.status !== query.status) {
          return false;
        }
        if (!search) return true;
        return (
          order.id.toLowerCase().includes(search) ||
          order.customerName.toLowerCase().includes(search) ||
          order.customerEmail.toLowerCase().includes(search)
        );
      })
      .sort(latestFirst);
  },

  async getOrder(id) {
    await delay(200);
    return adminOrders.find((order) => order.id === id) ?? null;
  },

  async updateOrderStatus(id, status) {
    await delay(300);
    const index = adminOrders.findIndex((order) => order.id === id);
    if (index === -1) throw new Error(`Order ${id} was not found.`);

    const current = adminOrders[index];
    const nextPaymentStatus =
      status === "refunded"
        ? "refunded"
        : BILLABLE_STATUSES.includes(status)
          ? "paid"
          : current.paymentStatus;

    const updated: AdminOrder = {
      ...current,
      status,
      paymentStatus: nextPaymentStatus,
    };
    adminOrders[index] = updated;
    return updated;
  },

  async listCustomers() {
    await delay(250);
    return seedCustomers.map((customer) => {
      const customerOrders = adminOrders.filter(
        (order) => order.customerId === customer.id,
      );
      return {
        ...customer,
        orderCount: customerOrders.length,
        totalSpent: customerOrders
          .filter((order) => BILLABLE_STATUSES.includes(order.status))
          .reduce((total, order) => total + order.total, 0),
      };
    });
  },

  async listInventory() {
    await delay(250);
    return adminInventory.map((item) => ({ ...item }));
  },

  async updateInventory(update) {
    await delay(250);
    const index = adminInventory.findIndex(
      (item) => item.productId === update.productId,
    );
    if (index === -1) throw new Error("That product could not be found.");

    const current = adminInventory[index];
    const next: AdminInventoryItem = {
      ...current,
      ...(typeof update.stock === "number"
        ? { stock: Math.max(0, Math.floor(update.stock)) }
        : {}),
      ...(update.status ? { status: update.status } : {}),
    };
    adminInventory[index] = next;
    return { ...next };
  },

  async listProducts() {
    await delay(250);
    return mockAdminProducts.map(cloneAdminProduct);
  },

  async createProduct(input) {
    await delay(300);
    if (
      mockAdminProducts.some((product) => product.slug === input.slug.trim())
    ) {
      throw new Error("That product slug is already in use.");
    }
    const product: AdminProduct = {
      id: `admin-product-${nextMockProductId++}`,
      slug: input.slug,
      name: input.name,
      brand: null,
      tagline: null,
      description: null,
      price: input.price,
      currency: "USD",
      layout: null,
      switchType: null,
      categoryId: input.categoryId,
      badge: undefined,
      status: "draft",
      featured: false,
      inStock: false,
      stockQuantity: 0,
      highlights: [],
      specs: [],
      images: [],
      colorways: [],
      rating: 0,
      reviewCount: 0,
    };
    applyProductInput(product, input);
    mockAdminProducts.push(product);
    mockVariantsByProductId.set(product.id, []);
    return cloneAdminProduct(product);
  },

  async updateProduct(id, input) {
    await delay(300);
    const product = findMockProduct(id);
    const slug = input.slug.trim();
    if (
      mockAdminProducts.some(
        (item) => item.id !== id && item.slug === slug,
      )
    ) {
      throw new Error("That product slug is already in use.");
    }
    applyProductInput(product, input);
    return cloneAdminProduct(product);
  },

  async deleteProduct(id) {
    await delay(300);
    const index = mockAdminProducts.findIndex((item) => item.id === id);
    if (index === -1) throw new Error("That product could not be found.");
    mockAdminProducts.splice(index, 1);
    mockVariantsByProductId.delete(id);
  },

  async listVariants(productId) {
    await delay(200);
    findMockProduct(productId);
    return (mockVariantsByProductId.get(productId) ?? []).map(cloneVariant);
  },

  async createVariant(productId, input) {
    await delay(250);
    const product = findMockProduct(productId);
    const sku = input.sku.trim();
    assertUniqueMockSku(sku);
    const variant: AdminVariant = {
      id: `admin-variant-${nextMockVariantId++}`,
      productId,
      sku,
      name: input.name?.trim() || input.color?.trim() || sku,
      color: input.color?.trim() || null,
      imageUrl: input.imageUrl?.trim() || null,
      layout: input.layout ?? null,
      switchType: input.switchType ?? null,
      price: input.price,
      currency: "USD",
      stock: input.stock,
      reserved: 0,
      active: true,
    };
    applyVariantInput(variant, input);
    const variants = mockVariantsByProductId.get(productId) ?? [];
    variants.push(variant);
    mockVariantsByProductId.set(productId, variants);
    product.colorways.push({
      id: variant.id,
      name: variant.name,
      color: variant.color,
      imageUrl: variant.imageUrl,
    });
    refreshMockProductStock(product);
    return cloneVariant(variant);
  },

  async updateVariant(productId, variantId, input) {
    await delay(250);
    const product = findMockProduct(productId);
    const variants = mockVariantsByProductId.get(productId) ?? [];
    const variant = variants.find((item) => item.id === variantId);
    if (!variant) throw new Error("That variant could not be found.");
    if (variant.reserved > input.stock) {
      throw new Error("Stock cannot be lower than the reserved quantity.");
    }
    const sku = input.sku.trim();
    assertUniqueMockSku(sku, variantId);
    applyVariantInput(variant, input);
    const colorway = product.colorways.find((item) => item.id === variantId);
    if (colorway) {
      colorway.name = variant.name;
      colorway.color = variant.color;
      colorway.imageUrl = variant.imageUrl;
    }
    refreshMockProductStock(product);
    return cloneVariant(variant);
  },

  async deactivateVariant(productId, variantId) {
    await delay(250);
    const product = findMockProduct(productId);
    const variants = mockVariantsByProductId.get(productId) ?? [];
    const variant = variants.find((item) => item.id === variantId);
    if (!variant) throw new Error("That variant could not be found.");
    variant.active = false;
    product.colorways = product.colorways.filter(
      (colorway) => colorway.id !== variantId,
    );
    refreshMockProductStock(product);
  },

  async listCategories() {
    await delay(150);
    return mockAdminCategories.map(cloneCategory);
  },

  async createCategory(input: AdminCategoryInput) {
    await delay(250);
    const name = input.name.trim();
    const derivedSlug = name.toLowerCase().replace(/\s+/g, "-");
    if (
      mockAdminCategories.some(
        (category) => category.slug === derivedSlug,
      )
    ) {
      throw new Error("That category slug is already in use.");
    }
    const category: AdminCategory = {
      id: String(nextMockCategoryId++),
      name,
      slug: derivedSlug,
      description: input.description?.trim() || null,
      imageUrl: input.imageUrl?.trim() || null,
      isActive: true,
    };
    mockAdminCategories.push(category);
    return cloneCategory(category);
  },
};
