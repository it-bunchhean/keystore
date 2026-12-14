import type {
  AdminService,
  AuthService,
  ContentService,
  ProductService,
} from "@/services/contracts";
import type {
  AdminInventoryItem,
  AdminOrder,
  AdminOverview,
  AdminTopProduct,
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

export const mockAuthService: AuthService = {
  async login({ email }) {
    await delay(500);
    return {
      user: { id: "mock-user-1", name: email.split("@")[0] ?? "Guest", email },
    };
  },

  async register({ name, email }) {
    await delay(500);
    return { user: { id: "mock-user-2", name, email } };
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
};
