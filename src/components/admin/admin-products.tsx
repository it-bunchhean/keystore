"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoading,
  AdminPageHeader,
  AdminSearch,
  AdminStatCard,
} from "@/components/admin/admin-ui";
import { ProductForm } from "@/components/admin/product-form";
import { VariantManager } from "@/components/admin/variant-manager";
import { adminService } from "@/services";
import { INVENTORY_STATUS_OPTIONS } from "@/lib/admin";
import { PRODUCT_STATUS_LABELS } from "@/lib/admin-products";
import { formatNumber, formatPrice } from "@/lib/format";
import type { AdminCategory, AdminProduct, InventoryStatus } from "@/types";

type StatusFilter = InventoryStatus | "all";

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All products" },
  ...INVENTORY_STATUS_OPTIONS,
];

type EditorState =
  | { mode: "create" }
  | { mode: "edit"; productId: string }
  | null;

export function AdminProducts() {
  const [products, setProducts] = useState<AdminProduct[] | null>(null);
  const [categories, setCategories] = useState<AdminCategory[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [editor, setEditor] = useState<EditorState>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    setProducts(null);
    setCategories(null);
    setError(null);

    Promise.all([adminService.listProducts(), adminService.listCategories()])
      .then(([productList, categoryList]) => {
        if (!active) return;
        setProducts(productList);
        setCategories(categoryList);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(
          reason instanceof Error && reason.message
            ? reason.message
            : "Products could not be loaded.",
        );
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const editorKey = editor
    ? editor.mode === "create"
      ? "create"
      : `edit-${editor.productId}`
    : null;

  useEffect(() => {
    if (!editorKey) return;
    editorRef.current?.scrollIntoView({ block: "start" });
  }, [editorKey]);

  const categoriesById = useMemo(
    () => new Map((categories ?? []).map((category) => [category.id, category])),
    [categories],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (products ?? []).filter((product) => {
      if (status !== "all" && product.status !== status) return false;
      if (!term) return true;
      const categoryName = product.categoryId
        ? (categoriesById.get(product.categoryId)?.name ?? "")
        : "";
      return (
        product.name.toLowerCase().includes(term) ||
        product.slug.toLowerCase().includes(term) ||
        (product.brand ?? "").toLowerCase().includes(term) ||
        categoryName.toLowerCase().includes(term) ||
        (product.layout ?? "").toLowerCase().includes(term)
      );
    });
  }, [categoriesById, products, search, status]);

  const totalProducts = (products ?? []).length;
  const activeProducts = (products ?? []).filter(
    (product) => product.status === "active",
  ).length;
  const totalUnits = (products ?? []).reduce(
    (total, product) => total + product.stockQuantity,
    0,
  );
  const outOfStock = (products ?? []).filter(
    (product) => product.stockQuantity === 0,
  ).length;
  const notLive = (products ?? []).filter(
    (product) => product.status !== "active",
  ).length;

  const editingProduct =
    editor?.mode === "edit"
      ? (products ?? []).find((product) => product.id === editor.productId)
      : undefined;

  async function refreshProductList() {
    try {
      const list = await adminService.listProducts();
      setProducts(list);
    } catch (reason) {
      setActionError(
        reason instanceof Error && reason.message
          ? reason.message
          : "The product list could not be refreshed.",
      );
    }
  }

  function openCreate() {
    setEditor({ mode: "create" });
    setNotice(null);
    setActionError(null);
    setConfirmDeleteId(null);
  }

  function openEdit(product: AdminProduct) {
    setEditor({ mode: "edit", productId: product.id });
    setNotice(null);
    setActionError(null);
    setConfirmDeleteId(null);
  }

  function handleSaved(saved: AdminProduct) {
    const wasCreate = editor?.mode === "create";
    setProducts((current) => {
      if (!current) return [saved];
      const exists = current.some((product) => product.id === saved.id);
      return exists
        ? current.map((product) =>
            product.id === saved.id ? saved : product,
          )
        : [...current, saved];
    });
    setEditor({ mode: "edit", productId: saved.id });
    setActionError(null);
    setConfirmDeleteId(null);
    setNotice(
      wasCreate
        ? "Product created. Add at least one active variant so it can be sold."
        : "Product saved.",
    );
  }

  function handleCategoryCreated(category: AdminCategory) {
    setCategories((current) => {
      const list = current ?? [];
      if (list.some((item) => item.id === category.id)) return list;
      return [...list, category].sort((a, b) => a.name.localeCompare(b.name));
    });
  }

  async function deleteProduct(product: AdminProduct) {
    if (deletingId) return;
    setDeletingId(product.id);
    setActionError(null);
    try {
      await adminService.deleteProduct(product.id);
      setProducts((current) =>
        current
          ? current.filter((item) => item.id !== product.id)
          : current,
      );
      if (editor?.mode === "edit" && editor.productId === product.id) {
        setEditor(null);
      }
      setConfirmDeleteId(null);
      setNotice(`Deleted ${product.name}.`);
    } catch (reason) {
      setActionError(
        reason instanceof Error && reason.message
          ? reason.message
          : `Product ${product.name} could not be deleted.`,
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <AdminPageHeader
        title="Products"
        description="Create products, manage variants and stock, and control what is live in the storefront."
        actions={
          <Button
            type="button"
            variant="solid"
            size="sm"
            className="rounded-none"
            onClick={openCreate}
            disabled={products === null || categories === null}
          >
            <Plus aria-hidden="true" />
            New product
          </Button>
        }
      />

      {error ? (
        <AdminErrorState
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : products === null || categories === null ? (
        <AdminLoading label="Loading products" />
      ) : (
        <>
          {editor && (
            <div ref={editorRef} className="space-y-4">
              {editor.mode === "create" ? (
                <ProductForm
                  key="create-product"
                  categories={categories}
                  onCancel={() => setEditor(null)}
                  onSaved={handleSaved}
                  onCategoryCreated={handleCategoryCreated}
                />
              ) : editingProduct ? (
                <>
                  <ProductForm
                    key={editingProduct.id}
                    product={editingProduct}
                    categories={categories}
                    onCancel={() => setEditor(null)}
                    onSaved={handleSaved}
                    onCategoryCreated={handleCategoryCreated}
                  />
                  <VariantManager
                    key={editingProduct.id}
                    product={editingProduct}
                    onProductsChanged={() => void refreshProductList()}
                  />
                </>
              ) : null}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <AdminStatCard
              label="Catalog size"
              value={formatNumber(totalProducts)}
              hint={`${activeProducts} active · ${notLive} not live`}
            />
            <AdminStatCard
              label="Units in stock"
              value={formatNumber(totalUnits)}
              hint={`${outOfStock} product${outOfStock === 1 ? "" : "s"} out of stock`}
            />
            <AdminStatCard
              label="Not live"
              value={formatNumber(notLive)}
              hint="Draft or archived products"
            />
          </div>

          {notice && (
            <p
              role="status"
              aria-live="polite"
              className="border border-border bg-surface/50 px-4 py-3 text-sm"
            >
              {notice}
            </p>
          )}

          {actionError && (
            <p
              role="alert"
              className="border border-red-600/30 bg-red-600/5 px-4 py-3 text-sm text-red-600 dark:text-red-400"
            >
              {actionError}
            </p>
          )}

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
              placeholder="Search product, slug, category…"
            />
          </div>

          <p aria-live="polite" className="text-xs text-muted-foreground">
            Showing {filtered.length} of {products.length} products
          </p>

          {products.length === 0 ? (
            <div className="border border-border">
              <AdminEmptyState
                title="No products yet"
                description="Create your first product to start building the catalog."
              />
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-border">
              <AdminEmptyState
                title="No matching products"
                description="Try a different catalog status or clear the search."
              />
            </div>
          ) : (
            <div className="overflow-x-auto border border-border">
              <table className="w-full min-w-[58rem] border-collapse text-sm">
                <caption className="sr-only">Product catalog</caption>
                <thead className="border-b border-border bg-surface/50">
                  <tr className="text-left text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    <th scope="col" className="px-4 py-3 font-medium">
                      Product
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Category
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Price
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Stock
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((product) => {
                    const categoryName = product.categoryId
                      ? (categoriesById.get(product.categoryId)?.name ??
                        `Category ${product.categoryId}`)
                      : "Uncategorized";
                    const deleting = deletingId === product.id;
                    const confirming = confirmDeleteId === product.id;
                    return (
                      <tr
                        key={product.id}
                        aria-busy={deleting}
                        className="transition-colors hover:bg-surface/40"
                      >
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium">{product.name}</p>
                            {product.badge && (
                              <Badge variant="muted">{product.badge}</Badge>
                            )}
                            {product.featured && (
                              <Badge variant="outline">Featured</Badge>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {[product.brand, product.slug]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        </td>
                        <td className="px-4 py-4 text-muted-foreground">
                          {categoryName}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 tabular-nums">
                          {formatPrice(product.price)}
                        </td>
                        <td className="px-4 py-4 tabular-nums">
                          <span>{formatNumber(product.stockQuantity)}</span>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {product.colorways.length} active variant
                            {product.colorways.length === 1 ? "" : "s"}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <Badge
                            variant={
                              product.status === "active" ? "default" : "muted"
                            }
                          >
                            {PRODUCT_STATUS_LABELS[product.status]}
                          </Badge>
                        </td>
                        <td className="px-4 py-4">
                          {confirming ? (
                            <div className="flex flex-wrap items-center justify-end gap-2">
                              <span className="text-xs text-muted-foreground">
                                Delete permanently?
                              </span>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="rounded-none border-red-600/40 text-red-600 hover:border-red-600 dark:text-red-400"
                                onClick={() => void deleteProduct(product)}
                                disabled={deleting}
                                aria-label={`Confirm deleting ${product.name}`}
                              >
                                {deleting && (
                                  <Loader2
                                    className="animate-spin"
                                    aria-hidden="true"
                                  />
                                )}
                                Delete
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="rounded-none"
                                onClick={() => setConfirmDeleteId(null)}
                                disabled={deleting}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center justify-end gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="rounded-none"
                                onClick={() => openEdit(product)}
                                aria-label={`Edit ${product.name}`}
                              >
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="rounded-none"
                                onClick={() => {
                                  setConfirmDeleteId(product.id);
                                  setActionError(null);
                                }}
                                aria-label={`Delete ${product.name}`}
                              >
                                Delete
                              </Button>
                              {product.status === "active" && (
                                <Link
                                  href={`/shop/${product.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  View
                                  <span className="sr-only">
                                    {" "}
                                    {product.name} in the storefront (opens in
                                    a new tab)
                                  </span>
                                  <ArrowUpRight
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                </Link>
                              )}
                            </div>
                          )}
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
