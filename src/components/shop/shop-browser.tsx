"use client";

import { useMemo, useState } from "react";
import { ProductGrid } from "@/components/product/product-grid";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import type { KeyboardLayout, Product, ProductSort, SwitchType } from "@/types";

const layouts: KeyboardLayout[] = ["60%", "65%", "75%", "TKL", "96%", "100%"];
const switches: SwitchType[] = ["Linear", "Tactile", "Clicky"];
const sortOptions: { value: ProductSort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

const PRICE_STEP = 5;

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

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

interface PriceFilterProps {
  bounds: [number, number];
  value: [number, number];
  onChange: (value: [number, number]) => void;
}

function PriceFilter({ bounds, value, onChange }: PriceFilterProps) {
  const [min, max] = bounds;

  return (
    <fieldset className="w-full min-w-0 sm:w-72">
      <legend className="mb-2 flex w-full items-baseline justify-between text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
        <span>Price</span>
        <span className="font-normal normal-case tracking-normal text-foreground">
          {currency.format(value[0])} – {currency.format(value[1])}
        </span>
      </legend>
      <Slider
        min={min}
        max={max}
        step={PRICE_STEP}
        value={value}
        minStepsBetweenThumbs={1}
        onValueChange={(next) => onChange([next[0], next[1]])}
        aria-label="Price range"
        className="py-2"
      />
      <div className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>{currency.format(min)}</span>
        <span>{currency.format(max)}</span>
      </div>
    </fieldset>
  );
}

export function ShopBrowser({ products }: { products: Product[] }) {
  const [layout, setLayout] = useState<KeyboardLayout | null>(null);
  const [switchType, setSwitchType] = useState<SwitchType | null>(null);
  const [sort, setSort] = useState<ProductSort>("featured");
  // null means "no price filter" (full range)
  const [priceRange, setPriceRange] = useState<[number, number] | null>(null);

  // Full price range of the catalog, rounded to the slider step
  const priceBounds = useMemo<[number, number]>(() => {
    if (products.length === 0) return [0, 0];
    const prices = products.map((product) => product.price);
    return [
      Math.floor(Math.min(...prices) / PRICE_STEP) * PRICE_STEP,
      Math.ceil(Math.max(...prices) / PRICE_STEP) * PRICE_STEP,
    ];
  }, [products]);

  const canFilterPrice = priceBounds[0] < priceBounds[1];
  const activePrice = priceRange ?? priceBounds;
  const priceActive =
    canFilterPrice &&
    priceRange !== null &&
    (priceRange[0] > priceBounds[0] || priceRange[1] < priceBounds[1]);

  const visible = useMemo(() => {
    const [minPrice, maxPrice] = priceRange ?? priceBounds;

    const filtered = products.filter(
      (product) =>
        (!layout || product.layout === layout) &&
        (!switchType || product.switchType === switchType) &&
        product.price >= minPrice &&
        product.price <= maxPrice,
    );

    const sorted = [...filtered];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [products, layout, switchType, sort, priceRange, priceBounds]);

  const hasFilters = layout !== null || switchType !== null || priceActive;

  return (
    <div>
      <div className="flex flex-col gap-6 border-b border-border py-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:gap-10">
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

          {canFilterPrice && (
            <PriceFilter
              bounds={priceBounds}
              value={activePrice}
              onChange={setPriceRange}
            />
          )}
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
                setPriceRange(null);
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
