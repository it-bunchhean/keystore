"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/admin/status-badge";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoading,
  AdminPageHeader,
} from "@/components/admin/admin-ui";
import { adminService } from "@/services";
import { orderActions, type OrderAction } from "@/lib/admin";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { AdminOrder, OrderStatus } from "@/types";

function BackToOrders() {
  return (
    <Link
      href="/admin/orders"
      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      All orders
    </Link>
  );
}

export function AdminOrderDetail({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<AdminOrder | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<OrderStatus | null>(null);
  const [confirming, setConfirming] = useState<OrderAction | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setOrder(undefined);
    setError(null);
    setConfirming(null);

    adminService
      .getOrder(orderId)
      .then((result) => {
        if (active) setOrder(result);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error
              ? reason.message
              : `Order ${orderId} could not be loaded.`,
          );
        }
      });

    return () => {
      active = false;
    };
  }, [orderId, reloadKey]);

  if (error) {
    return (
      <div className="space-y-6">
        <BackToOrders />
        <AdminErrorState
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      </div>
    );
  }

  if (order === undefined) {
    return (
      <div className="space-y-6">
        <BackToOrders />
        <AdminLoading label="Loading order" />
      </div>
    );
  }

  if (order === null) {
    return (
      <div className="space-y-6">
        <BackToOrders />
        <div className="border border-border rounded-sm">
          <AdminEmptyState
            title="Order not found"
            description={`We couldn't find an order with the number ${orderId}.`}
          />
        </div>
      </div>
    );
  }

  const actions = orderActions(order.status);
  const itemCount = order.items.reduce((count, item) => count + item.quantity, 0);

  async function updateStatus(next: OrderStatus) {
    if (!order) return;
    setActionError(null);
    setUpdating(next);
    try {
      const updated = await adminService.updateOrderStatus(order.id, next);
      setOrder(updated);
    } catch (reason) {
      setActionError(
        reason instanceof Error
          ? reason.message
          : `Order ${order.id} could not be updated.`,
      );
    } finally {
      setUpdating(null);
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <BackToOrders />

      <AdminPageHeader
        title={order.id}
        description={`Placed ${formatDateTime(order.placedAt)} by ${order.customerName}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        }
      />

      {actionError && (
        <p
          role="alert"
          className="border border-red-600/30 bg-red-600/5 px-3 py-2 text-sm text-red-600 dark:text-red-400 rounded-sm"
        >
          {actionError}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section aria-labelledby="order-items-heading" className="border border-border rounded-sm">
            <div className="border-b border-border p-5 sm:p-6">
              <h2 id="order-items-heading" className="text-sm font-medium">
                Items
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {itemCount} {itemCount === 1 ? "item" : "items"} in this order
              </p>
            </div>

            <ul className="divide-y divide-border px-5 sm:px-6">
              {order.items.map((item) => (
                <li
                  key={`${item.productId}-${item.colorway}`}
                  className="flex items-start justify-between gap-4 py-4"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{item.productName}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.colorway} · Qty {item.quantity}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="tabular-nums">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatPrice(item.unitPrice)} each
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-border p-5 sm:p-6">
              <dl className="ml-auto max-w-xs space-y-2 text-sm">
                <div className="flex justify-between gap-6">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-6">
                  <dt className="text-muted-foreground">Shipping</dt>
                  <dd className="tabular-nums">
                    {order.shipping === 0 ? "Free" : formatPrice(order.shipping)}
                  </dd>
                </div>
                <div className="flex justify-between gap-6">
                  <dt className="text-muted-foreground">Tax</dt>
                  <dd className="tabular-nums">{formatPrice(order.tax)}</dd>
                </div>
                <div className="flex justify-between gap-6 border-t border-border pt-3 text-base font-medium">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{formatPrice(order.total)}</dd>
                </div>
              </dl>
            </div>
          </section>

          {order.note && (
            <section
              aria-labelledby="order-note-heading"
              className="border border-border bg-surface/40 p-5 sm:p-6 rounded-sm"
            >
              <h2 id="order-note-heading" className="text-sm font-medium">
                Customer note
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {order.note}
              </p>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section
            aria-labelledby="order-actions-heading"
            className="border border-border p-5 sm:p-6 rounded-sm"
          >
            <h2 id="order-actions-heading" className="text-sm font-medium">
              Fulfilment
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Move this order through the fulfilment flow.
            </p>

            <div className="mt-4 flex flex-col gap-2">
              {actions.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No further actions for this order.
                </p>
              ) : (
                actions.map((action) => (
                  <Button
                    key={action.status}
                    type="button"
                    variant={action.destructive ? "outline" : "solid"}
                    className="w-full justify-start rounded-sm"
                    onClick={() => {
                      if (action.destructive) {
                        setConfirming(action);
                      } else {
                        void updateStatus(action.status);
                      }
                    }}
                    disabled={updating !== null || confirming !== null}
                  >
                    {updating === action.status ? (
                      <Loader2 className="animate-spin" aria-hidden="true" />
                    ) : (
                      <ArrowRight aria-hidden="true" />
                    )}
                    {action.label}
                  </Button>
                ))
              )}
            </div>

            {confirming && (
              <div
                role="group"
                aria-label="Confirm status change"
                className="mt-4 border border-border bg-surface/50 p-3 rounded-sm"
              >
                <p className="text-sm font-medium">{confirming.label}?</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  This changes the order status immediately and cannot be undone
                  from this screen.
                </p>
                <div className="mt-3 flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="solid"
                    className="flex-1 rounded-sm"
                    disabled={updating !== null}
                    autoFocus
                    onClick={() => {
                      const next = confirming.status;
                      setConfirming(null);
                      void updateStatus(next);
                    }}
                  >
                    Confirm
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="flex-1 rounded-sm"
                    disabled={updating !== null}
                    onClick={() => setConfirming(null)}
                  >
                    Go back
                  </Button>
                </div>
              </div>
            )}

            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              Changes are kept for this demo session and will sync through the
              admin service once the backend is connected.
            </p>
          </section>

          <section
            aria-labelledby="order-customer-heading"
            className="border border-border p-5 sm:p-6 rounded-sm"
          >
            <h2 id="order-customer-heading" className="text-sm font-medium">
              Customer
            </h2>
            <p className="mt-4 text-sm font-medium">{order.customerName}</p>
            <a
              href={`mailto:${order.customerEmail}`}
              className="mt-1 block break-all text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {order.customerEmail}
            </a>
          </section>

          <section
            aria-labelledby="order-shipping-heading"
            className="border border-border p-5 sm:p-6 rounded-sm"
          >
            <h2 id="order-shipping-heading" className="text-sm font-medium">
              Shipping address
            </h2>
            <address className="mt-4 space-y-0.5 text-sm not-italic text-muted-foreground">
              <p className="text-foreground">{order.shippingAddress.line1}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.region}{" "}
                {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
            </address>
          </section>

          <section
            aria-labelledby="order-payment-heading"
            className="border border-border p-5 sm:p-6 rounded-sm"
          >
            <h2 id="order-payment-heading" className="text-sm font-medium">
              Payment
            </h2>
            <div className="mt-4">
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Order total {formatPrice(order.total)}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
