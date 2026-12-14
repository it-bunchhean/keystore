import type {
  AdminAddress,
  AdminCustomer,
  AdminInventoryItem,
  AdminOrder,
  AdminOrderLine,
  AdminRevenuePoint,
  CustomerStatus,
  InventoryStatus,
  OrderStatus,
  PaymentStatus,
} from "@/types";
import { products } from "./products";

/**
 * Demo store operations data. Never import this file from components or pages —
 * go through `@/services`.
 */

interface CustomerSeed {
  id: string;
  name: string;
  email: string;
  location: string;
  joinedAt: string;
  status: CustomerStatus;
  address: AdminAddress;
}

const customerSeeds: CustomerSeed[] = [
  {
    id: "cus-1",
    name: "Maya Chen",
    email: "maya.chen@example.com",
    location: "San Francisco, CA",
    joinedAt: "2025-03-12",
    status: "vip",
    address: {
      line1: "218 Valencia Street",
      city: "San Francisco",
      region: "CA",
      postalCode: "94103",
      country: "United States",
    },
  },
  {
    id: "cus-2",
    name: "Daniel Okafor",
    email: "daniel.okafor@example.com",
    location: "Austin, TX",
    joinedAt: "2025-08-04",
    status: "active",
    address: {
      line1: "1408 Holly Street",
      city: "Austin",
      region: "TX",
      postalCode: "78702",
      country: "United States",
    },
  },
  {
    id: "cus-3",
    name: "Sofia Ramirez",
    email: "sofia.ramirez@example.com",
    location: "Barcelona, Spain",
    joinedAt: "2024-11-19",
    status: "vip",
    address: {
      line1: "Carrer de Mallorca 214",
      city: "Barcelona",
      region: "Catalonia",
      postalCode: "08008",
      country: "Spain",
    },
  },
  {
    id: "cus-4",
    name: "Leo Fischer",
    email: "leo.fischer@example.com",
    location: "Berlin, Germany",
    joinedAt: "2025-01-27",
    status: "active",
    address: {
      line1: "Oderberger Straße 12",
      city: "Berlin",
      region: "Berlin",
      postalCode: "10435",
      country: "Germany",
    },
  },
  {
    id: "cus-5",
    name: "Amara Singh",
    email: "amara.singh@example.com",
    location: "London, UK",
    joinedAt: "2025-06-08",
    status: "vip",
    address: {
      line1: "44 Redchurch Street",
      city: "London",
      region: "England",
      postalCode: "E2 7DP",
      country: "United Kingdom",
    },
  },
  {
    id: "cus-6",
    name: "Noah Williams",
    email: "noah.williams@example.com",
    location: "Toronto, Canada",
    joinedAt: "2026-02-14",
    status: "active",
    address: {
      line1: "91 Ossington Avenue",
      city: "Toronto",
      region: "ON",
      postalCode: "M6J 2Z4",
      country: "Canada",
    },
  },
  {
    id: "cus-7",
    name: "Hana Sato",
    email: "hana.sato@example.com",
    location: "Tokyo, Japan",
    joinedAt: "2026-04-02",
    status: "active",
    address: {
      line1: "2-14-5 Jingumae",
      city: "Shibuya",
      region: "Tokyo",
      postalCode: "150-0001",
      country: "Japan",
    },
  },
  {
    id: "cus-8",
    name: "Elias Novak",
    email: "elias.novak@example.com",
    location: "Stockholm, Sweden",
    joinedAt: "2025-09-21",
    status: "blocked",
    address: {
      line1: "Hornsgatan 78",
      city: "Stockholm",
      region: "Stockholm",
      postalCode: "118 21",
      country: "Sweden",
    },
  },
];

const customerById = new Map(customerSeeds.map((customer) => [customer.id, customer]));
const catalogById = new Map(products.map((product) => [product.id, product]));

function orderLine(productId: string, colorwayId: string, quantity: number): AdminOrderLine {
  const product = catalogById.get(productId);
  const colorway = product?.colorways.find((item) => item.id === colorwayId);
  if (!product || !colorway) {
    throw new Error(`Unknown mock order line: ${productId}/${colorwayId}`);
  }
  return {
    productId,
    productName: product.name,
    colorway: colorway.name,
    quantity,
    unitPrice: product.price,
  };
}

interface OrderSeed {
  id: string;
  customerId: string;
  placedAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  items: AdminOrderLine[];
  note?: string;
}

function makeOrder(seed: OrderSeed): AdminOrder {
  const customer = customerById.get(seed.customerId);
  if (!customer) throw new Error(`Unknown mock customer: ${seed.customerId}`);

  const subtotal = seed.items.reduce(
    (total, line) => total + line.unitPrice * line.quantity,
    0,
  );
  const shipping = subtotal >= 150 ? 0 : 12;
  const tax = Math.round(subtotal * 0.08);

  return {
    ...seed,
    customerName: customer.name,
    customerEmail: customer.email,
    subtotal,
    shipping,
    tax,
    total: subtotal + shipping + tax,
    shippingAddress: customer.address,
  };
}

export const seedOrders: AdminOrder[] = [
  makeOrder({
    id: "KS-1057",
    customerId: "cus-1",
    placedAt: "2026-12-12T10:42:00Z",
    status: "pending",
    paymentStatus: "pending",
    items: [orderLine("ks-core-65", "paper", 1), orderLine("ks-pro-75", "graphite", 1)],
    note: "Please leave with the concierge if I'm out.",
  }),
  makeOrder({
    id: "KS-1056",
    customerId: "cus-2",
    placedAt: "2026-12-12T08:15:00Z",
    status: "paid",
    paymentStatus: "paid",
    items: [orderLine("ks-air-60", "frost", 1), orderLine("ks-halo-75", "onyx", 1)],
  }),
  makeOrder({
    id: "KS-1055",
    customerId: "cus-3",
    placedAt: "2026-12-11T17:30:00Z",
    status: "packing",
    paymentStatus: "paid",
    items: [orderLine("ks-zen-65", "sand", 2)],
  }),
  makeOrder({
    id: "KS-1054",
    customerId: "cus-4",
    placedAt: "2026-12-11T11:05:00Z",
    status: "shipped",
    paymentStatus: "paid",
    items: [orderLine("ks-pro-75", "midnight", 1), orderLine("ks-core-65", "graphite", 1)],
  }),
  makeOrder({
    id: "KS-1053",
    customerId: "cus-5",
    placedAt: "2026-12-10T19:22:00Z",
    status: "delivered",
    paymentStatus: "paid",
    items: [orderLine("ks-flux-75", "onyx", 1), orderLine("ks-air-60", "frost", 1)],
  }),
  makeOrder({
    id: "KS-1052",
    customerId: "cus-6",
    placedAt: "2026-12-09T14:48:00Z",
    status: "delivered",
    paymentStatus: "paid",
    items: [orderLine("ks-halo-75", "graphite", 1)],
  }),
  makeOrder({
    id: "KS-1051",
    customerId: "cus-7",
    placedAt: "2026-12-08T09:34:00Z",
    status: "cancelled",
    paymentStatus: "pending",
    items: [orderLine("ks-core-65", "panda", 1)],
    note: "Customer asked to cancel before payment cleared.",
  }),
  makeOrder({
    id: "KS-1050",
    customerId: "cus-8",
    placedAt: "2026-12-07T16:12:00Z",
    status: "paid",
    paymentStatus: "paid",
    items: [orderLine("ks-air-60", "frost", 2)],
  }),
  makeOrder({
    id: "KS-1049",
    customerId: "cus-1",
    placedAt: "2026-12-06T12:05:00Z",
    status: "delivered",
    paymentStatus: "paid",
    items: [orderLine("ks-pro-75", "paper", 1), orderLine("ks-zen-65", "paper", 1)],
  }),
  makeOrder({
    id: "KS-1048",
    customerId: "cus-3",
    placedAt: "2026-12-05T18:40:00Z",
    status: "refunded",
    paymentStatus: "refunded",
    items: [orderLine("ks-halo-75", "graphite", 1)],
    note: "Refunded after the parcel was returned in transit.",
  }),
  makeOrder({
    id: "KS-1047",
    customerId: "cus-2",
    placedAt: "2026-12-04T10:25:00Z",
    status: "shipped",
    paymentStatus: "paid",
    items: [orderLine("ks-core-65", "graphite", 1), orderLine("ks-air-60", "frost", 1)],
  }),
  makeOrder({
    id: "KS-1046",
    customerId: "cus-4",
    placedAt: "2026-12-03T15:55:00Z",
    status: "delivered",
    paymentStatus: "paid",
    items: [orderLine("ks-zen-65", "sand", 1), orderLine("ks-halo-75", "onyx", 1)],
  }),
  makeOrder({
    id: "KS-1045",
    customerId: "cus-5",
    placedAt: "2026-12-02T11:18:00Z",
    status: "paid",
    paymentStatus: "paid",
    items: [orderLine("ks-flux-75", "onyx", 1)],
  }),
  makeOrder({
    id: "KS-1044",
    customerId: "cus-6",
    placedAt: "2026-12-01T09:10:00Z",
    status: "packing",
    paymentStatus: "paid",
    items: [
      orderLine("ks-pro-75", "graphite", 1),
      orderLine("ks-core-65", "paper", 1),
      orderLine("ks-halo-75", "graphite", 1),
    ],
  }),
  makeOrder({
    id: "KS-1043",
    customerId: "cus-7",
    placedAt: "2026-11-30T20:05:00Z",
    status: "delivered",
    paymentStatus: "paid",
    items: [orderLine("ks-air-60", "frost", 1)],
  }),
  makeOrder({
    id: "KS-1042",
    customerId: "cus-8",
    placedAt: "2026-11-29T13:45:00Z",
    status: "delivered",
    paymentStatus: "paid",
    items: [orderLine("ks-core-65", "panda", 1), orderLine("ks-zen-65", "sand", 1)],
  }),
];

const billableStatuses: OrderStatus[] = ["paid", "packing", "shipped", "delivered"];

export const seedCustomers: AdminCustomer[] = customerSeeds.map((customer) => {
  const customerOrders = seedOrders.filter((order) => order.customerId === customer.id);
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    location: customer.location,
    joinedAt: customer.joinedAt,
    status: customer.status,
    orderCount: customerOrders.length,
    totalSpent: customerOrders
      .filter((order) => billableStatuses.includes(order.status))
      .reduce((total, order) => total + order.total, 0),
  };
});

const stockByProductId: Record<string, { stock: number; threshold: number; status: InventoryStatus }> = {
  "ks-core-65": { stock: 42, threshold: 10, status: "active" },
  "ks-pro-75": { stock: 18, threshold: 10, status: "active" },
  "ks-air-60": { stock: 6, threshold: 10, status: "active" },
  "ks-halo-75": { stock: 9, threshold: 10, status: "active" },
  "ks-zen-65": { stock: 3, threshold: 8, status: "active" },
  "ks-flux-75": { stock: 0, threshold: 6, status: "active" },
};

export const seedInventory: AdminInventoryItem[] = products.map((product) => {
  const stock = stockByProductId[product.id] ?? {
    stock: 0,
    threshold: 8,
    status: "draft" as const,
  };
  return {
    productId: product.id,
    name: product.name,
    slug: product.slug,
    sku: `KS-${product.slug.toUpperCase()}`,
    layout: product.layout,
    price: product.price,
    stock: stock.stock,
    lowStockThreshold: stock.threshold,
    status: stock.status,
  };
});

export const seedRevenueSeries: AdminRevenuePoint[] = [
  { label: "Oct 20", revenue: 280, orders: 1 },
  { label: "Oct 27", revenue: 560, orders: 2 },
  { label: "Nov 3", revenue: 320, orders: 1 },
  { label: "Nov 10", revenue: 640, orders: 2 },
  { label: "Nov 17", revenue: 300, orders: 1 },
  { label: "Nov 24", revenue: 690, orders: 2 },
  { label: "Dec 1", revenue: 720, orders: 2 },
  { label: "Dec 8", revenue: 1408, orders: 3 },
];
