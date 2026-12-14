import type {
  CustomerStatus,
  InventoryStatus,
  OrderStatus,
  PaymentStatus,
} from "@/types";

/**
 * Demo-only admin credentials used by the mock service.
 *
 * TODO(spring-boot): remove these once the backend authenticates admins and
 * the admin area is protected by a server-side session. This file is only a
 * frontend gate for local development, not a security boundary.
 */
export const ADMIN_DEMO_EMAIL = "admin@keystore.dev";
export const ADMIN_DEMO_PASSWORD = "admin1234";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Awaiting payment",
  paid: "Paid",
  packing: "Packing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const ORDER_STATUS_OPTIONS: {
  value: OrderStatus | "all";
  label: string;
}[] = [
  { value: "all", label: "All orders" },
  { value: "pending", label: "Awaiting payment" },
  { value: "paid", label: "Paid" },
  { value: "packing", label: "Packing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  paid: "Paid",
  pending: "Payment pending",
  failed: "Payment failed",
  refunded: "Refunded",
};

export const CUSTOMER_STATUS_LABELS: Record<CustomerStatus, string> = {
  active: "Active",
  vip: "VIP",
  blocked: "Blocked",
};

export const INVENTORY_STATUS_OPTIONS: {
  value: InventoryStatus;
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Archived" },
];

/** Up to two initials for avatar chips. */
export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export interface OrderAction {
  status: OrderStatus;
  label: string;
  destructive?: boolean;
}

/** The next fulfilment steps available for an order. */
export function orderActions(status: OrderStatus): OrderAction[] {
  switch (status) {
    case "pending":
      return [
        { status: "paid", label: "Mark as paid" },
        { status: "cancelled", label: "Cancel order", destructive: true },
      ];
    case "paid":
      return [
        { status: "packing", label: "Start packing" },
        { status: "cancelled", label: "Cancel order", destructive: true },
      ];
    case "packing":
      return [
        { status: "shipped", label: "Mark as shipped" },
        { status: "cancelled", label: "Cancel order", destructive: true },
      ];
    case "shipped":
      return [{ status: "delivered", label: "Mark as delivered" }];
    case "delivered":
      return [{ status: "refunded", label: "Refund order", destructive: true }];
    default:
      return [];
  }
}

/**
 * The single non-destructive next step for the orders table. Destructive
 * actions such as cancellations and refunds stay on the detail screen where
 * they are confirmed. Returns `null` for closed or fully delivered orders.
 */
export function nextFulfilmentAction(status: OrderStatus): OrderAction | null {
  return orderActions(status).find((action) => !action.destructive) ?? null;
}
