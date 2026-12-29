"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/admin/status-badge";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoading,
  AdminPageHeader,
  AdminSearch,
} from "@/components/admin/admin-ui";
import { adminService } from "@/services";
import {
  ORDER_STATUS_OPTIONS,
  nextFulfilmentAction,
} from "@/lib/admin";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { AdminOrder, OrderStatus } from "@/types";

type StatusFilter = OrderStatus | "all";

export function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setOrders(null);
    setError(null);

    adminService
      .listOrders()
      .then((result) => {
        if (active) setOrders(result);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error
              ? reason.message
              : "Orders could not be loaded.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (orders ?? []).filter((order) => {
      if (status !== "all" && order.status !== status) return false;
      if (!term) return true;
      return (
        order.id.toLowerCase().includes(term) ||
        order.customerName.toLowerCase().includes(term) ||
        order.customerEmail.toLowerCase().includes(term)
      );
    });
  }, [orders, search, status]);

  const pendingCount =
    orders?.filter((order) => order.status === "pending").length ?? 0;

  async function updateStatus(order: AdminOrder, next: OrderStatus) {
    if (next === order.status) return;
    setActionError(null);
    setUpdatingId(order.id);
    try {
      const updated = await adminService.updateOrderStatus(order.id, next);
      setOrders((current) =>
        current
          ? current.map((item) => (item.id === updated.id ? updated : item))
          : current,
      );
    } catch (reason) {
      setActionError(
        reason instanceof Error
          ? reason.message
          : `Order ${order.id} could not be updated.`,
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <AdminPageHeader
        title="Orders"
        description="Review, fulfil, and refund storefront orders. Status changes are kept for this session."
        actions={
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{pendingCount}</span>{" "}
            awaiting payment
          </p>
        }
      />

      {error ? (
        <AdminErrorState
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : orders === null ? (
        <AdminLoading label="Loading orders" />
      ) : (
        <>
          <div className="flex flex-col gap-4 border-y border-border py-4 lg:flex-row lg:items-center lg:justify-between">
            <AdminFilterChips
              label="Filter orders by status"
              options={ORDER_STATUS_OPTIONS}
              value={status}
              onChange={setStatus}
            />
            <AdminSearch
              id="admin-order-search"
              label="Search orders"
              value={search}
              onChange={setSearch}
              placeholder="Search order, customer, email…"
            />
          </div>

          {actionError && (
            <p
              role="alert"
              className="border border-red-600/30 bg-red-600/5 px-3 py-2 text-sm text-red-600 dark:text-red-400 rounded-sm"
            >
              {actionError}
            </p>
          )}

          <p aria-live="polite" className="text-xs text-muted-foreground">
            Showing {filtered.length} of {orders.length} orders
          </p>

          {filtered.length === 0 ? (
            <div className="border border-border rounded-sm">
              <AdminEmptyState
                title="No matching orders"
                description="Try a different status or clear the search to see every order."
              />
            </div>
          ) : (
            <div className="overflow-x-auto border border-border rounded-sm">
              <table className="w-full min-w-[56rem] border-collapse text-sm">
                <caption className="sr-only">Storefront orders</caption>
                <thead className="border-b border-border bg-surface/50">
                  <tr className="text-left text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    <th scope="col" className="px-4 py-3 font-medium">Order</th>
                    <th scope="col" className="px-4 py-3 font-medium">Customer</th>
                    <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">
                      Items
                    </th>
                    <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">
                      Placed
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">Status</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">Total</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">
                      Update
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((order) => {
                    const updating = updatingId === order.id;
                    const nextAction = nextFulfilmentAction(order.status);
                    const closed =
                      order.status === "cancelled" || order.status === "refunded";
                    return (
                      <tr
                        key={order.id}
                        aria-busy={updating}
                        className="transition-colors hover:bg-surface/40"
                      >
                        <td className="whitespace-nowrap px-4 py-4">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="font-medium underline-offset-4 hover:underline"
                          >
                            {order.id}
                          </Link>
                        </td>
                        <td className="px-4 py-4">
                          <p className="truncate">{order.customerName}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {order.customerEmail}
                          </p>
                        </td>
                        <td className="hidden whitespace-nowrap px-4 py-4 text-muted-foreground sm:table-cell">
                          {order.items.reduce(
                            (count, item) => count + item.quantity,
                            0,
                          )}{" "}
                          items
                        </td>
                        <td className="hidden whitespace-nowrap px-4 py-4 text-muted-foreground md:table-cell">
                          {formatDateTime(order.placedAt)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          <OrderStatusBadge status={order.status} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums">
                          {formatPrice(order.total)}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-end gap-2">
                            {nextAction ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="rounded-sm"
                                disabled={updating}
                                onClick={() =>
                                  void updateStatus(order, nextAction.status)
                                }
                              >
                                {updating ? (
                                  <Loader2
                                    className="animate-spin"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <ArrowRight aria-hidden="true" />
                                )}
                                {nextAction.label}
                              </Button>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                {closed ? "Closed" : "Fulfilled"}
                              </span>
                            )}
                            {!updating && (
                              <Link
                                href={`/admin/orders/${order.id}`}
                                aria-label={`Open order ${order.id}`}
                                className="inline-flex size-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                <ArrowUpRight className="size-4" aria-hidden="true" />
                              </Link>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
