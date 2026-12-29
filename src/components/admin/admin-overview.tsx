"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, TrendingDown, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/admin/status-badge";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoading,
  AdminPageHeader,
} from "@/components/admin/admin-ui";
import { adminService } from "@/services";
import { formatChange, formatDate, formatNumber, formatPrice } from "@/lib/format";
import type {
  AdminKpi,
  AdminOverview as AdminOverviewData,
  AdminRevenuePoint,
} from "@/types";
import { cn } from "@/lib/utils";

function kpiValue(kpi: AdminKpi): string {
  switch (kpi.format) {
    case "currency":
      return formatPrice(kpi.value);
    case "percent":
      return `${kpi.value.toFixed(1)}%`;
    default:
      return formatNumber(kpi.value);
  }
}

function RevenueChart({ points }: { points: AdminRevenuePoint[] }) {
  if (points.length === 0) return null;

  const maxRevenue = Math.max(1, ...points.map((point) => point.revenue));
  const total = points.reduce((sum, point) => sum + point.revenue, 0);

  return (
    <section
      aria-labelledby="revenue-heading"
      className="border border-border p-5 sm:p-6 rounded-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="revenue-heading" className="text-sm font-medium">
            Revenue
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Last {points.length} weeks
          </p>
        </div>
        <p className="text-2xl font-medium tracking-tightest tabular-nums">
          {formatPrice(total)}
        </p>
      </div>

      <figure className="mt-8">
        <div aria-hidden="true" className="flex h-44 items-end gap-2 sm:gap-3">
          {points.map((point) => (
            <div
              key={point.label}
              className="group flex h-full flex-1 flex-col justify-end gap-2"
            >
              <div className="flex flex-1 items-end">
                <div
                  className="w-full bg-foreground transition-opacity duration-300 group-hover:opacity-80"
                  style={{
                    height: `${Math.max(4, (point.revenue / maxRevenue) * 100)}%`,
                  }}
                  title={`${point.label}: ${formatPrice(point.revenue)} · ${point.orders} orders`}
                />
              </div>
              <p className="text-center text-[10px] leading-tight text-muted-foreground">
                {point.label}
              </p>
            </div>
          ))}
        </div>
        <figcaption className="sr-only">
          Weekly revenue from {points[0]?.label} to {points[points.length - 1]?.label}.
        </figcaption>
        <table className="sr-only">
          <caption>Weekly revenue and order count</caption>
          <thead>
            <tr>
              <th scope="col">Week</th>
              <th scope="col">Revenue</th>
              <th scope="col">Orders</th>
            </tr>
          </thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.label}>
                <th scope="row">{point.label}</th>
                <td>{formatPrice(point.revenue)}</td>
                <td>{point.orders}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </section>
  );
}

function LowStockPanel({ data }: { data: AdminOverviewData }) {
  return (
    <section
      aria-labelledby="low-stock-heading"
      className="border border-border p-5 sm:p-6 rounded-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="low-stock-heading" className="text-sm font-medium">
            Inventory alerts
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            At or below the reorder threshold
          </p>
        </div>
        <Link
          href="/admin/products"
          className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Manage
        </Link>
      </div>

      {data.lowStock.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">
          Every product is comfortably stocked.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-border">
          {data.lowStock.slice(0, 5).map((item) => (
            <li key={item.productId} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.sku}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm tabular-nums">
                  {item.stock === 0 ? "Out of stock" : `${item.stock} left`}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Threshold {item.lowStockThreshold}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function RecentOrdersPanel({ data }: { data: AdminOverviewData }) {
  return (
    <section aria-labelledby="recent-orders-heading" className="border border-border rounded-sm">
      <div className="flex items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
        <div>
          <h2 id="recent-orders-heading" className="text-sm font-medium">
            Recent orders
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            The latest activity from the storefront
          </p>
        </div>
        <Link
          href="/admin/orders"
          className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          View all
        </Link>
      </div>

      {data.recentOrders.length === 0 ? (
        <AdminEmptyState
          title="No orders yet"
          description="New storefront orders will appear here."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-sm">
            <caption className="sr-only">Recent orders</caption>
            <thead className="border-b border-border bg-surface/50">
              <tr className="text-left text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                <th scope="col" className="px-5 py-3 font-medium sm:px-6">Order</th>
                <th scope="col" className="px-5 py-3 font-medium sm:px-6">Customer</th>
                <th scope="col" className="px-5 py-3 font-medium sm:px-6">Placed</th>
                <th scope="col" className="px-5 py-3 font-medium sm:px-6">Status</th>
                <th scope="col" className="px-5 py-3 text-right font-medium sm:px-6">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.recentOrders.map((order) => (
                <tr key={order.id} className="transition-colors hover:bg-surface/40">
                  <td className="px-5 py-4 sm:px-6">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {order.id}
                    </Link>
                  </td>
                  <td className="px-5 py-4 sm:px-6">
                    <p className="truncate">{order.customerName}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {order.customerEmail}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-muted-foreground sm:px-6">
                    {formatDate(order.placedAt)}
                  </td>
                  <td className="px-5 py-4 sm:px-6">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums sm:px-6">
                    {formatPrice(order.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function TopProductsPanel({ data }: { data: AdminOverviewData }) {
  const maxRevenue = Math.max(1, ...data.topProducts.map((product) => product.revenue));

  return (
    <section
      aria-labelledby="top-products-heading"
      className="border border-border p-5 sm:p-6 rounded-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="top-products-heading" className="text-sm font-medium">
            Top products
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            By revenue across paid orders
          </p>
        </div>
      </div>

      {data.topProducts.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">
          No product revenue yet.
        </p>
      ) : (
        <ul className="mt-5 space-y-5">
          {data.topProducts.map((product, index) => (
            <li key={product.productId}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="min-w-0 truncate text-sm">
                  <span className="mr-2 text-xs tabular-nums text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {product.name}
                </p>
                <p className="shrink-0 text-sm tabular-nums">
                  {formatPrice(product.revenue)}
                </p>
              </div>
              <div className="mt-2 h-1 bg-surface">
                <div
                  className="h-1 bg-foreground"
                  style={{ width: `${(product.revenue / maxRevenue) * 100}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatNumber(product.unitsSold)} units sold
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function OverviewContent({ data }: { data: AdminOverviewData }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {data.kpis.map((kpi) => {
          const positive = kpi.change >= 0;
          const TrendIcon = positive ? TrendingUp : TrendingDown;
          return (
            <Link
              key={kpi.id}
              href={kpi.href}
              className="group border border-border bg-background p-5 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {kpi.label}
              </p>
              <p className="mt-2 text-2xl font-medium tracking-tightest tabular-nums sm:text-3xl">
                {kpiValue(kpi)}
              </p>
              <p
                className={cn(
                  "mt-3 inline-flex items-center gap-1 text-xs tabular-nums",
                  positive ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <TrendIcon className="size-3.5" aria-hidden="true" />
                <span className="sr-only">
                  {positive ? "Increase of" : "Decrease of"}
                </span>
                {formatChange(kpi.change)}
                <span className="font-normal text-muted-foreground">
                  {kpi.changeLabel}
                </span>
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {kpi.hint}
              </p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <RevenueChart points={data.revenueSeries} />
        <LowStockPanel data={data} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <RecentOrdersPanel data={data} />
        <TopProductsPanel data={data} />
      </div>
    </>
  );
}

export function AdminOverview() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setData(null);
    setError(null);

    adminService
      .getOverview()
      .then((result) => {
        if (active) setData(result);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error
              ? reason.message
              : "The store overview could not be loaded.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  return (
    <div className="space-y-6 sm:space-y-8">
      <AdminPageHeader
        title="Overview"
        description="A quiet view of how the store is performing, with the orders and products that need you next."
        actions={
          <Button asChild variant="solid" size="sm" className="rounded-sm">
            <Link href="/admin/orders">
              Process orders
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      {error ? (
        <AdminErrorState
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : data ? (
        <OverviewContent data={data} />
      ) : (
        <AdminLoading label="Loading store overview" />
      )}
    </div>
  );
}
