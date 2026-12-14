/** Admin-only domain types. The storefront never imports these directly. */

export type AdminRole = "admin";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
}

export interface AdminLoginPayload {
  email: string;
  password: string;
}

export interface AdminSession {
  user: AdminUser;
}

export type OrderStatus =
  | "pending"
  | "paid"
  | "packing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentStatus = "paid" | "pending" | "failed" | "refunded";

export interface AdminOrderLine {
  productId: string;
  productName: string;
  colorway: string;
  quantity: number;
  unitPrice: number;
}

export interface AdminAddress {
  line1: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
}

export interface AdminOrder {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  placedAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  items: AdminOrderLine[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  shippingAddress: AdminAddress;
  note?: string;
}

export interface AdminOrderQuery {
  status?: OrderStatus | "all";
  search?: string;
}

export type CustomerStatus = "active" | "vip" | "blocked";

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  location: string;
  joinedAt: string;
  orderCount: number;
  totalSpent: number;
  status: CustomerStatus;
}

export type InventoryStatus = "active" | "draft" | "archived";

export interface AdminInventoryItem {
  productId: string;
  name: string;
  slug: string;
  sku: string;
  layout: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
  status: InventoryStatus;
}

export interface AdminInventoryUpdate {
  productId: string;
  stock?: number;
  status?: InventoryStatus;
}

export type AdminMetricFormat = "currency" | "number" | "percent";

export interface AdminKpi {
  id: "revenue" | "orders" | "customers" | "average-order";
  label: string;
  value: number;
  format: AdminMetricFormat;
  /** Percentage change versus the previous period. */
  change: number;
  changeLabel: string;
  hint: string;
  href: string;
}

export interface AdminRevenuePoint {
  label: string;
  revenue: number;
  orders: number;
}

export interface AdminTopProduct {
  productId: string;
  name: string;
  unitsSold: number;
  revenue: number;
}

export interface AdminOverview {
  kpis: AdminKpi[];
  revenueSeries: AdminRevenuePoint[];
  recentOrders: AdminOrder[];
  lowStock: AdminInventoryItem[];
  topProducts: AdminTopProduct[];
}
