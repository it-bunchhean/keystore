import { Badge } from "@/components/ui/badge";
import {
  CUSTOMER_STATUS_LABELS,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/admin";
import type { CustomerStatus, OrderStatus, PaymentStatus } from "@/types";

type Tone = "solid" | "outline" | "muted";

function StatusBadge({ label, tone }: { label: string; tone: Tone }) {
  return (
    <Badge
      variant={tone === "solid" ? "default" : tone === "muted" ? "muted" : "outline"}
      className="whitespace-nowrap"
    >
      {label}
    </Badge>
  );
}

const orderTones: Record<OrderStatus, Tone> = {
  pending: "outline",
  paid: "solid",
  packing: "muted",
  shipped: "solid",
  delivered: "solid",
  cancelled: "muted",
  refunded: "muted",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <StatusBadge label={ORDER_STATUS_LABELS[status]} tone={orderTones[status]} />;
}

const paymentTones: Record<PaymentStatus, Tone> = {
  paid: "solid",
  pending: "outline",
  failed: "outline",
  refunded: "muted",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <StatusBadge label={PAYMENT_STATUS_LABELS[status]} tone={paymentTones[status]} />;
}

const customerTones: Record<CustomerStatus, Tone> = {
  active: "outline",
  vip: "solid",
  blocked: "muted",
};

export function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  return (
    <StatusBadge label={CUSTOMER_STATUS_LABELS[status]} tone={customerTones[status]} />
  );
}
