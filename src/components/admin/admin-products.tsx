"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoading,
  AdminPageHeader,
  AdminSearch,
  AdminStatCard,
} from "@/components/admin/admin-ui";
import { adminService } from "@/services";
import { INVENTORY_STATUS_OPTIONS } from "@/lib/admin";
import { formatNumber, formatPrice } from "@/lib/format";
import type { AdminInventoryItem, InventoryStatus } from "@/types";

type StatusFilter = InventoryStatus | "all";

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All products" },
  ...INVENTORY_STATUS_OPTIONS,
];

function stockHint(item: AdminInventoryItem): string {
  if (item.stock === 0) return "Out of stock";
  if (item.stock <= item.lowStockThreshold) {
    return `Low stock · reorder at ${item.lowStockThreshold}`;
  }
  return `Reorder threshold ${item.lowStockThreshold}`;
}

function InventoryRow({
  item,
  onUpdated,
}: {
  item: AdminInventoryItem;
  onUpdated: (item: AdminInventoryItem) => void;
}) {
  const [stock, setStock] = useState(String(item.stock));
  const [saving, setSaving] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStock(String(item.stock));
  }, [item.stock]);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 2000);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const parsedStock = Number(stock);
  const dirty =
    stock.trim() !== "" &&
    Number.isFinite(parsedStock) &&
    Math.floor(parsedStock) !== item.stock;

  async function saveStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    if (!Number.isFinite(parsedStock) || parsedStock < 0 || !Number.isInteger(parsedStock)) {
      setError("Enter a whole number of 0 or more.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const updated = await adminService.updateInventory({
        productId: item.productId,
        stock: parsedStock,
      });
      onUpdated(updated);
      setSaved(true);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : `Stock for ${item.name} could not be saved.`,
      );
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(event: React.ChangeEvent<HTMLSelectElement>) {
    const next = INVENTORY_STATUS_OPTIONS.find(
      (option) => option.value === event.target.value,
    );
    if (!next || next.value === item.status) return;

    setStatusSaving(true);
    setError(null);
    try {
      const updated = await adminService.updateInventory({
        productId: item.productId,
        status: next.value,
      });
      onUpdated(updated);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : `The catalog status for ${item.name} could not be saved.`,
      );
    } finally {
      setStatusSaving(false);
    }
  }

  return (
    <tr
      aria-busy={saving || statusSaving}
      className="transition-colors hover:bg-surface/40"
    >
      <td className="px-4 py-4">
        <p className="font-medium">{item.name}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {item.sku} · {item.layout}
        </p>
        {error && (
          <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </td>
      <td className="whitespace-nowrap px-4 py-4 tabular-nums">
        {formatPrice(item.price)}
      </td>
      <td className="px-4 py-4">
        <form onSubmit={saveStock} className="flex items-center gap-2">
          <Input
            id={`stock-${item.productId}`}
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={stock}
            onChange={(event) => {
              setStock(event.target.value);
              setSaved(false);
              setError(null);
            }}
            aria-label={`Stock for ${item.name}`}
            className="h-9 w-20 rounded-none text-right text-sm tabular-nums"
          />
          <Button
            type="submit"
            variant="outline"
            size="sm"
            className="rounded-none"
            disabled={!dirty || saving}
          >
            {saving ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            Save
          </Button>
          {saved && (
            <span role="status" className="text-xs text-muted-foreground">
              Saved
            </span>
          )}
        </form>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {dirty ? "Unsaved stock change" : stockHint(item)}
        </p>
      </td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-2">
          <Select
            value={item.status}
            onChange={(event) => void changeStatus(event)}
            disabled={statusSaving}
            aria-label={`Catalog status for ${item.name}`}
            wrapperClassName="w-32"
            className="h-9 rounded-none text-xs"
          >
            {INVENTORY_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          {statusSaving && (
            <Loader2
              className="size-4 animate-spin text-muted-foreground"
              aria-hidden="true"
            />
          )}
        </div>
      </td>
      <td className="px-4 py-4 text-right">
        <Link
          href={`/shop/${item.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          View
          <span className="sr-only"> {item.name} in the storefront (opens in a new tab)</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </td>
    </tr>
  );
}

export function AdminProducts() {
  const [items, setItems] = useState<AdminInventoryItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    setItems(null);
    setError(null);

    adminService
      .listInventory()
      .then((result) => {
        if (active) setItems(result);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error
              ? reason.message
              : "Inventory could not be loaded.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (items ?? []).filter((item) => {
      if (status !== "all" && item.status !== status) return false;
      if (!term) return true;
      return (
        item.name.toLowerCase().includes(term) ||
        item.sku.toLowerCase().includes(term) ||
        item.layout.toLowerCase().includes(term)
      );
    });
  }, [items, search, status]);

  const totalUnits = (items ?? []).reduce((total, item) => total + item.stock, 0);
  const lowStock = (items ?? []).filter(
    (item) => item.stock <= item.lowStockThreshold,
  ).length;
  const outOfStock = (items ?? []).filter((item) => item.stock === 0).length;

  function replaceItem(updated: AdminInventoryItem) {
    setItems((current) =>
      current
        ? current.map((item) =>
            item.productId === updated.productId ? updated : item,
          )
        : current,
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <AdminPageHeader
        title="Products"
        description="Manage stock levels and catalog availability for the storefront."
        actions={
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{outOfStock}</span> out
            of stock
          </p>
        }
      />

      {error ? (
        <AdminErrorState
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : items === null ? (
        <AdminLoading label="Loading inventory" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminStatCard
              label="Units in stock"
              value={formatNumber(totalUnits)}
              hint={`Across ${items.length} products`}
            />
            <AdminStatCard
              label="Low stock"
              value={formatNumber(lowStock)}
              hint="At or below the reorder threshold"
            />
            <AdminStatCard
              label="Not sellable"
              value={formatNumber(
                items.filter((item) => item.status !== "active").length,
              )}
              hint="Draft or archived products"
            />
          </div>

          <div className="flex flex-col gap-4 border-y border-border py-4 lg:flex-row lg:items-center lg:justify-between">
            <AdminFilterChips
              label="Filter products by status"
              options={STATUS_FILTERS}
              value={status}
              onChange={setStatus}
            />
            <AdminSearch
              id="admin-product-search"
              label="Search products"
              value={search}
              onChange={setSearch}
              placeholder="Search product, SKU, layout…"
            />
          </div>

          <p aria-live="polite" className="text-xs text-muted-foreground">
            Showing {filtered.length} of {items.length} products
          </p>

          {filtered.length === 0 ? (
            <div className="border border-border">
              <AdminEmptyState
                title="No matching products"
                description="Try a different catalog status or clear the search."
              />
            </div>
          ) : (
            <div className="overflow-x-auto border border-border">
              <table className="w-full min-w-[52rem] border-collapse text-sm">
                <caption className="sr-only">Product inventory</caption>
                <thead className="border-b border-border bg-surface/50">
                  <tr className="text-left text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    <th scope="col" className="px-4 py-3 font-medium">Product</th>
                    <th scope="col" className="px-4 py-3 font-medium">Price</th>
                    <th scope="col" className="px-4 py-3 font-medium">Stock</th>
                    <th scope="col" className="px-4 py-3 font-medium">Status</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">
                      Storefront
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((item) => (
                    <InventoryRow
                      key={item.productId}
                      item={item}
                      onUpdated={replaceItem}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
