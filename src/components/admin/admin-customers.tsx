"use client";

import { useEffect, useMemo, useState } from "react";
import { CustomerStatusBadge } from "@/components/admin/status-badge";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoading,
  AdminPageHeader,
  AdminSearch,
  AdminStatCard,
} from "@/components/admin/admin-ui";
import { adminService } from "@/services";
import { formatDate, formatNumber, formatPrice } from "@/lib/format";
import type { AdminCustomer } from "@/types";

export function AdminCustomers() {
  const [customers, setCustomers] = useState<AdminCustomer[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    setCustomers(null);
    setError(null);

    adminService
      .listCustomers()
      .then((result) => {
        if (active) setCustomers(result);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error
              ? reason.message
              : "Customers could not be loaded.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (customers ?? []).filter((customer) => {
      if (!term) return true;
      return (
        customer.name.toLowerCase().includes(term) ||
        customer.email.toLowerCase().includes(term) ||
        customer.location.toLowerCase().includes(term)
      );
    });
  }, [customers, search]);

  const lifetimeValue = (customers ?? []).reduce(
    (total, customer) => total + customer.totalSpent,
    0,
  );
  const vipCount =
    customers?.filter((customer) => customer.status === "vip").length ?? 0;

  return (
    <div className="space-y-6 sm:space-y-8">
      <AdminPageHeader
        title="Customers"
        description="See who buys from the store, where they are, and how much they spend."
        actions={
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{vipCount}</span> VIP
            accounts
          </p>
        }
      />

      {error ? (
        <AdminErrorState
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : customers === null ? (
        <AdminLoading label="Loading customers" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminStatCard
              label="Customers"
              value={formatNumber(customers.length)}
              hint="Accounts that have ordered"
            />
            <AdminStatCard
              label="Lifetime value"
              value={formatPrice(lifetimeValue)}
              hint="Across paid orders"
            />
            <AdminStatCard
              label="Blocked"
              value={formatNumber(
                customers.filter((customer) => customer.status === "blocked").length,
              )}
              hint="Accounts that cannot order"
            />
          </div>

          <div className="flex flex-col gap-4 border-y border-border py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground" aria-live="polite">
              Showing {filtered.length} of {customers.length} customers
            </p>
            <AdminSearch
              id="admin-customer-search"
              label="Search customers"
              value={search}
              onChange={setSearch}
              placeholder="Search name, email, location…"
            />
          </div>

          {filtered.length === 0 ? (
            <div className="border border-border rounded-sm">
              <AdminEmptyState
                title="No matching customers"
                description="Try a different name, email, or location."
              />
            </div>
          ) : (
            <div className="overflow-x-auto border border-border rounded-sm">
              <table className="w-full min-w-[46rem] border-collapse text-sm">
                <caption className="sr-only">Store customers</caption>
                <thead className="border-b border-border bg-surface/50">
                  <tr className="text-left text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    <th scope="col" className="px-4 py-3 font-medium">Customer</th>
                    <th scope="col" className="px-4 py-3 font-medium">Location</th>
                    <th scope="col" className="px-4 py-3 font-medium">Joined</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">
                      Orders
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">
                      Spent
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((customer) => (
                    <tr
                      key={customer.id}
                      className="transition-colors hover:bg-surface/40"
                    >
                      <td className="px-4 py-4">
                        <p className="font-medium">{customer.name}</p>
                        <p className="mt-1 break-all text-xs text-muted-foreground">
                          {customer.email}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-muted-foreground">
                        {customer.location}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                        {formatDate(customer.joinedAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums">
                        {formatNumber(customer.orderCount)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums">
                        {formatPrice(customer.totalSpent)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <CustomerStatusBadge status={customer.status} />
                      </td>
                    </tr>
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
