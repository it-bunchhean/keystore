"use client";

import { useMemo, useState } from "react";
import { ProductGrid } from "@/components/product/product-grid";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { KeyboardLayout, Product, ProductSort, SwitchType } from "@/types";

const layouts: KeyboardLayout[] = ["60%", "65%", "75%"];
const switches: SwitchType[] = ["Linear", "Tactile", "Clicky"];
const sortOptions: { value: ProductSort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

interface FilterChipsProps<T extends string> {
  label: string;
  options: T[];
  value: T | null;
  onChange: (value: T | null) => void;
}

function FilterChips<T extends string>({
  label,
  options,
  value,
  onChange,
}: FilterChipsProps<T>) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = option === value;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(active ? null : option)}
              className={cn(
                "rounded-none border px-4 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border hover:border-foreground/60",
              )}
            >
              {option}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function ShopBrowser({ products }: { products: Product[] }) {
  const [layout, setLayout] = useState<KeyboardLayout | null>(null);
  const [switchType, setSwitchType] = useState<SwitchType | null>(null);
  const [sort, setSort] = useState<ProductSort>("featured");

  const visible = useMemo(() => {
    const filtered = products.filter(
      (product) =>
        (!layout || product.layout === layout) &&
        (!switchType || product.switchType === switchType),
    );

    const sorted = [...filtered];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [products, layout, switchType, sort]);

  const hasFilters = layout !== null || switchType !== null;

  return (
    <div>
      <div className="flex flex-col gap-6 border-b border-border py-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-6 sm:flex-row sm:gap-10">
          <FilterChips
            label="Layout"
            options={layouts}
            value={layout}
            onChange={setLayout}
          />
          <FilterChips
            label="Switch"
            options={switches}
            value={switchType}
            onChange={setSwitchType}
          />
        </div>

        <div className="flex items-end gap-3">
          <div>
            <label
              htmlFor="shop-sort"
              className="mb-2 block text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground"
            >
              Sort by
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value as ProductSort)}
              className="h-10 rounded-none border border-input bg-background px-3 text-sm focus-visible:border-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          {hasFilters && (
            <Button
              variant="ghost"
              onClick={() => {
                setLayout(null);
                setSwitchType(null);
              }}
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      <p className="mt-6 text-sm text-muted-foreground" role="status" aria-live="polite">
        {visible.length} {visible.length === 1 ? "keyboard" : "keyboards"}
      </p>

      <div className="mt-8">
        {visible.length > 0 ? (
          <ProductGrid products={visible} />
        ) : (
          <div className="rounded-2xl border border-dashed border-border py-20 text-center">
            <p className="font-medium">No keyboards match these filters.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Try removing a filter to see the full collection.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
