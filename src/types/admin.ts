import type { KeyboardLayout, Product, ProductSpec, SwitchType } from "./product";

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

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  isActive: boolean;
}

export interface AdminCategoryInput {
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
}

export interface AdminColorway {
  id: string;
  name: string;
  color: string | null;
  imageUrl: string | null;
}

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  tagline: string | null;
  description: string | null;
  price: number;
  currency: string;
  layout: KeyboardLayout | null;
  switchType: SwitchType | null;
  categoryId: string | null;
  badge: Product["badge"];
  status: InventoryStatus;
  featured: boolean;
  inStock: boolean;
  stockQuantity: number;
  highlights: string[];
  specs: ProductSpec[];
  images: string[];
  colorways: AdminColorway[];
  rating: number;
  reviewCount: number;
}

export interface AdminProductInput {
  name: string;
  brand?: string | null;
  slug: string;
  tagline?: string | null;
  description?: string | null;
  price: number;
  currency?: string | null;
  layout?: KeyboardLayout | null;
  switchType?: SwitchType | null;
  categoryId: string;
  highlights: string[];
  specs: ProductSpec[];
  images: string[];
  featured: boolean;
  badge?: Product["badge"] | null;
  status: InventoryStatus;
}

export interface AdminVariant {
  id: string;
  productId: string;
  sku: string;
  name: string;
  color: string | null;
  imageUrl: string | null;
  layout: KeyboardLayout | null;
  switchType: SwitchType | null;
  price: number;
  currency: string;
  stock: number;
  reserved: number;
  active: boolean;
}

export interface AdminVariantInput {
  sku: string;
  name?: string | null;
  color?: string | null;
  imageUrl?: string | null;
  layout?: KeyboardLayout | null;
  switchType?: SwitchType | null;
  price: number;
  currency?: string | null;
  stock: number;
}
