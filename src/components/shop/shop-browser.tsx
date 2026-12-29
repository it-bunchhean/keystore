"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
const PRODUCTS_PER_PAGE = 12;
const MAX_PAGE_BUTTONS = 5;

type PageItem = number | "ellipsis-start" | "ellipsis-end";

function getPageItems(currentPage: number, pageCount: number): PageItem[] {
  if (pageCount <= MAX_PAGE_BUTTONS) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const start = Math.max(
    1,
    Math.min(
      currentPage - Math.floor(MAX_PAGE_BUTTONS / 2),
      pageCount - MAX_PAGE_BUTTONS + 1,
    ),
  );
  const end = start + MAX_PAGE_BUTTONS - 1;
  const pages: PageItem[] = [];

  if (start > 1) {
    pages.push(1);
    if (start > 2) pages.push("ellipsis-start");
  }

  for (let pageNumber = start; pageNumber <= end; pageNumber += 1) {
    pages.push(pageNumber);
  }

  if (end < pageCount) {
    if (end < pageCount - 1) pages.push("ellipsis-end");
    pages.push(pageCount);
  }

  return pages;
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const headingClass =
  "text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground";

const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

interface OptionProps {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
  className?: string;
}

/** A filter toggle that shows how many keyboards it would return. */
function Option({ label, count, active, onClick, className }: OptionProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={count === 0 && !active}
      onClick={onClick}
      className={cn(
        "flex items-center justify-between gap-2 border px-3 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-35",
        focusClass,
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border enabled:hover:border-foreground",
        className,
      )}
    >
      <span>{label}</span>
      <span
        className={cn(
          "text-xs tabular-nums",
          active ? "text-background/70" : "text-muted-foreground",
        )}
      >
        {count}
      </span>
    </button>
  );
}

function SortDropdown({
  value,
  onChange,
}: {
  value: ProductSort;
  onChange: (value: ProductSort) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const current = sortOptions.find((option) => option.value === value);

  // Focus the selected item on open, and close on an outside click
  useEffect(() => {
    if (!open) return;
    rootRef.current
      ?.querySelector<HTMLElement>('[aria-checked="true"]')
      ?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") return close();
    if (event.key === "Tab") return setOpen(false);

    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>("button"),
    );
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    items[next].focus();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
        className={cn(
          "flex h-10 min-w-56 items-center justify-between gap-3 rounded-sm border bg-background px-3 text-sm transition-colors hover:border-foreground",
          open ? "border-foreground" : "border-input",
          focusClass,
        )}
      >
        <span>
          <span className="text-muted-foreground">Sort: </span>
          <span className="font-medium">{current?.label}</span>
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
        >
          <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Sort by"
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 top-full z-20 mt-2 w-full rounded-sm border border-border bg-background p-1 shadow-lg"
        >
          {sortOptions.map((option) => {
            const selected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                tabIndex={-1}
                onClick={() => {
                  onChange(option.value);
                  close();
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-sm px-3 py-2 text-left text-sm hover:bg-muted focus:bg-muted focus:outline-none",
                  selected && "font-medium",
                )}
              >
                {option.label}
                {selected && <span aria-hidden="true">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ShopBrowser({ products }: { products: Product[] }) {
  const [layout, setLayout] = useState<KeyboardLayout | null>(null);
  const [switchType, setSwitchType] = useState<SwitchType | null>(null);
  const [sort, setSort] = useState<ProductSort>("featured");
  const [page, setPage] = useState(1);
  // null means "no price filter" (full range)
  const [priceRange, setPriceRange] = useState<[number, number] | null>(null);
  // Only affects small screens; the sidebar is always visible on large ones
  const [filtersOpen, setFiltersOpen] = useState(false);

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

  const { visible, layoutCounts, switchCounts } = useMemo(() => {
    const [minPrice, maxPrice] = priceRange ?? priceBounds;
    const inPrice = products.filter(
      (p) => p.price >= minPrice && p.price <= maxPrice,
    );
    const matchesLayout = (p: Product) => !layout || p.layout === layout;
    const matchesSwitch = (p: Product) =>
      !switchType || p.switchType === switchType;

    const sorted = inPrice.filter((p) => matchesLayout(p) && matchesSwitch(p));
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);

    return {
      visible: sorted,
      layoutCounts: new Map(
        layouts.map((option) => [
          option,
          inPrice.filter((p) => p.layout === option && matchesSwitch(p)).length,
        ]),
      ),
      switchCounts: new Map(
        switches.map((option) => [
          option,
          inPrice.filter((p) => p.switchType === option && matchesLayout(p))
            .length,
        ]),
      ),
    };
  }, [products, layout, switchType, sort, priceRange, priceBounds]);

  const pageCount = Math.max(1, Math.ceil(visible.length / PRODUCTS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const firstProduct = visible.length === 0
    ? 0
    : (currentPage - 1) * PRODUCTS_PER_PAGE + 1;
  const lastProduct = Math.min(currentPage * PRODUCTS_PER_PAGE, visible.length);
  const pageProducts = visible.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE,
  );

  const clearFilters = () => {
    setLayout(null);
    setSwitchType(null);
    setPriceRange(null);
    setPage(1);
  };

  const activeFilters = [
    layout && {
      key: "layout",
      label: layout,
      remove: () => {
        setLayout(null);
        setPage(1);
      },
    },
    switchType && {
      key: "switch",
      label: switchType,
      remove: () => {
        setSwitchType(null);
        setPage(1);
      },
    },
    priceActive && {
      key: "price",
      label: `${currency.format(activePrice[0])} – ${currency.format(activePrice[1])}`,
      remove: () => {
        setPriceRange(null);
        setPage(1);
      },
    },
  ].filter((filter) => !!filter);

  return (
    <div className="py-6 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]  lg:gap-10">
      <button
        type="button"
        aria-expanded={filtersOpen}
        aria-controls="shop-filters"
        onClick={() => setFiltersOpen((open) => !open)}
        className={cn(
          "flex w-full items-center justify-between border border-border px-4 py-3 text-sm font-medium lg:hidden",
          focusClass,
        )}
      >
        <span>
          Filters
          {activeFilters.length > 0 && ` (${activeFilters.length})`}
        </span>
        <span aria-hidden="true">{filtersOpen ? "−" : "+"}</span>
      </button>

      <aside
        id="shop-filters"
        aria-label="Filters"
        className={cn(
          "mt-4 space-y-8 lg:sticky lg:top-6 lg:mt-0 lg:block lg:self-start",
          !filtersOpen && "hidden",
        )}
      >
        <fieldset className="min-w-0">
          <legend className={cn(headingClass, "mb-3")}>Layout</legend>
          <div className="grid grid-cols-2 gap-2">
            {layouts.map((option) => (
              <Option
                key={option}
                label={option}
                className="rounded-sm"
                count={layoutCounts.get(option) ?? 0}
                active={layout === option}
                onClick={() => {
                  setLayout(layout === option ? null : option);
                  setPage(1);
                }}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className={cn(headingClass, "mb-3")}>Switch</legend>
          <div className="grid gap-2">
            {switches.map((option) => (
              <Option
                key={option}
                label={option}
                className="rounded-sm"
                count={switchCounts.get(option) ?? 0}
                active={switchType === option}
                onClick={() => {
                  setSwitchType(switchType === option ? null : option);
                  setPage(1);
                }}
              />
            ))}
          </div>
        </fieldset>

        {canFilterPrice && (
          <fieldset className="min-w-0">
            <legend className={cn(headingClass, "mb-3")}>Price</legend>
            <p className="mb-3 text-lg font-medium tabular-nums">
              {currency.format(activePrice[0])} –{" "}
              {currency.format(activePrice[1])}
            </p>
            <Slider
              min={priceBounds[0]}
              max={priceBounds[1]}
              step={PRICE_STEP}
              value={activePrice}
              minStepsBetweenThumbs={1}
              onValueChange={(next) => {
                setPriceRange([next[0], next[1]]);
                setPage(1);
              }}
              aria-label="Price range"
              className="py-2"
            />
          </fieldset>
        )}
      </aside>

      <section aria-label="Results" className="mt-6 min-w-0 lg:mt-0">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <p className="text-sm">
            <span className="text-2xl font-semibold tabular-nums">
              {visible.length}
            </span>{" "}
            <span className="text-muted-foreground">
              {visible.length === 1 ? "keyboard" : "keyboards"}
            </span>
          </p>
          <SortDropdown
            value={sort}
            onChange={(nextSort) => {
              setSort(nextSort);
              setPage(1);
            }}
          />
        </div>

        {activeFilters.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {activeFilters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                onClick={filter.remove}
                className={cn(
                  "flex items-center gap-2 bg-muted px-3 py-1.5 rounded-sm text-sm hover:bg-muted/70",
                  focusClass,
                )}
              >
                {filter.label}
                <span aria-hidden="true">×</span>
              </button>
            ))}
            <Button onClick={clearFilters}>
              Clear all
            </Button>
          </div>
        )}

        <div className="mt-6">
          {visible.length > 0 ? (
            <>
              <p
                className="mb-5 text-xs text-muted-foreground"
                role="status"
                aria-live="polite"
              >
                Showing {firstProduct}–{lastProduct} of {visible.length}{" "}
                {visible.length === 1 ? "keyboard" : "keyboards"}
              </p>
              <ProductGrid products={pageProducts} />
              {pageCount > 1 && (
                <nav
                  aria-label="Product pages"
                  className="mt-10 flex flex-col items-center justify-between gap-4 sm:flex-row"
                >
                  <p className="text-sm text-muted-foreground">
                    Page {currentPage} of {pageCount}
                  </p>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Previous page"
                      disabled={currentPage === 1}
                      onClick={() => setPage(currentPage - 1)}
                    >
                      <ChevronLeft aria-hidden="true" />
                    </Button>
                    {getPageItems(currentPage, pageCount).map((pageItem) =>
                      typeof pageItem === "number" ? (
                        <Button
                          key={pageItem}
                          type="button"
                          variant={
                            pageItem === currentPage ? "solid" : "outline"
                          }
                          size="icon"
                          aria-label={`Page ${pageItem}`}
                          aria-current={
                            pageItem === currentPage ? "page" : undefined
                          }
                          onClick={() => setPage(pageItem)}
                        >
                          {pageItem}
                        </Button>
                      ) : (
                        <span
                          key={pageItem}
                          aria-hidden="true"
                          className="flex size-10 items-center justify-center text-sm text-muted-foreground"
                        >
                          …
                        </span>
                      ),
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Next page"
                      disabled={currentPage === pageCount}
                      onClick={() => setPage(currentPage + 1)}
                    >
                      <ChevronRight aria-hidden="true" />
                    </Button>
                  </div>
                </nav>
              )}
            </>
          ) : (
            <div className="border border-dashed border-border px-6 py-20 text-center">
              <p className="font-medium">No keyboards match these filters.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Try removing a filter to see the full collection.
              </p>
              {activeFilters.length > 0 && (
                <Button className="mt-6" onClick={clearFilters}>
                  Clear all filters
                </Button>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
