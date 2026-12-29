"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { Loader2, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { adminService } from "@/services";
import { formatPrice } from "@/lib/format";
import { LAYOUT_OPTIONS, SWITCH_OPTIONS } from "@/lib/admin-products";
import type {
  AdminProduct,
  AdminVariant,
  AdminVariantInput,
  KeyboardLayout,
  SwitchType,
} from "@/types";

interface VariantFormValues {
  sku: string;
  name: string;
  color: string;
  imageUrl: string;
  layout: string;
  switchType: string;
  price: string;
  currency: string;
  stock: string;
}

type VariantFormErrors = Partial<Record<keyof VariantFormValues, string>>;

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const CURRENCY_PATTERN = /^[A-Za-z]{3}$/;

function initialVariantValues(variant?: AdminVariant): VariantFormValues {
  return {
    sku: variant?.sku ?? "",
    name: variant?.name ?? "",
    color: variant?.color ?? "",
    imageUrl: variant?.imageUrl ?? "",
    layout: variant?.layout ?? "",
    switchType: variant?.switchType ?? "",
    price: variant ? String(variant.price) : "",
    currency: variant?.currency ?? "USD",
    stock: variant ? String(variant.stock) : "0",
  };
}

function validateVariantForm(values: VariantFormValues): VariantFormErrors {
  const errors: VariantFormErrors = {};
  if (!values.sku.trim()) {
    errors.sku = "Enter a variant SKU.";
  } else if (values.sku.trim().length > 100) {
    errors.sku = "Keep the SKU under 100 characters.";
  }
  if (!values.name.trim()) {
    errors.name = "Enter a variant name.";
  } else if (values.name.trim().length > 120) {
    errors.name = "Keep the name under 120 characters.";
  }
  if (values.color.trim() && !HEX_COLOR.test(values.color.trim())) {
    errors.color = "Use a hex color like #1d2a44.";
  }
  if (values.imageUrl.trim().length > 2048) {
    errors.imageUrl = "Keep the image URL under 2048 characters.";
  }
  const price = Number(values.price);
  if (!values.price.trim() || !Number.isFinite(price)) {
    errors.price = "Enter a price.";
  } else if (price < 0.01) {
    errors.price = "Price must be at least 0.01.";
  }
  if (
    values.currency.trim() &&
    !CURRENCY_PATTERN.test(values.currency.trim())
  ) {
    errors.currency = "Use a three-letter currency code.";
  }
  const stock = Number(values.stock);
  if (
    !values.stock.trim() ||
    !Number.isFinite(stock) ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    errors.stock = "Enter a whole number of 0 or more.";
  }
  return errors;
}

function valuesToInput(values: VariantFormValues): AdminVariantInput {
  return {
    sku: values.sku.trim(),
    name: values.name.trim(),
    color: values.color.trim() || null,
    imageUrl: values.imageUrl.trim() || null,
    layout: values.layout ? (values.layout as KeyboardLayout) : null,
    switchType: values.switchType ? (values.switchType as SwitchType) : null,
    price: Number(values.price),
    currency: values.currency.trim().toUpperCase() || "USD",
    stock: Number(values.stock),
  };
}

interface VariantEditorFormProps {
  productId: string;
  variant?: AdminVariant;
  onSaved: (variant: AdminVariant) => void;
  onCancel: () => void;
}

function VariantEditorForm({
  productId,
  variant,
  onSaved,
  onCancel,
}: VariantEditorFormProps) {
  const baseId = useId();
  const fieldId = (field: string) => `${baseId}-variant-${field}`;
  const [values, setValues] = useState<VariantFormValues>(() =>
    initialVariantValues(variant),
  );
  const [errors, setErrors] = useState<VariantFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function setField<K extends keyof VariantFormValues>(
    field: K,
    value: VariantFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError(null);
  }

  function fieldAria(field: keyof VariantFormValues, hasHint = false) {
    const error = errors[field];
    return {
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error
        ? `${fieldId(field)}-error`
        : hasHint
          ? `${fieldId(field)}-hint`
          : undefined,
    };
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);
    const nextErrors = validateVariantForm(values);
    setErrors(nextErrors);
    const order: (keyof VariantFormValues)[] = [
      "sku",
      "name",
      "color",
      "imageUrl",
      "price",
      "currency",
      "stock",
    ];
    const firstInvalid = order.find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const input = valuesToInput(values);
      const saved = variant
        ? await adminService.updateVariant(productId, variant.id, input)
        : await adminService.createVariant(productId, input);
      onSaved(saved);
    } catch (reason) {
      setFormError(
        reason instanceof Error && reason.message
          ? reason.message
          : "The variant could not be saved.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-busy={submitting}
      className="mt-4 space-y-5 border border-dashed border-border bg-background p-4 sm:p-5 rounded-sm"
    >
      <p className="text-sm font-medium">
        {variant ? `Edit variant ${variant.sku}` : "New variant"}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <Label htmlFor={fieldId("sku")}>SKU</Label>
          <Input
            id={fieldId("sku")}
            className="mt-2 rounded-sm"
            value={values.sku}
            onChange={(event) => setField("sku", event.target.value)}
            disabled={submitting}
            maxLength={100}
            {...fieldAria("sku")}
          />
          {errors.sku && (
            <p
              id={`${fieldId("sku")}-error`}
              role="alert"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {errors.sku}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor={fieldId("name")}>Name</Label>
          <Input
            id={fieldId("name")}
            className="mt-2 rounded-sm"
            value={values.name}
            onChange={(event) => setField("name", event.target.value)}
            disabled={submitting}
            maxLength={120}
            placeholder="Graphite"
            {...fieldAria("name")}
          />
          {errors.name && (
            <p
              id={`${fieldId("name")}-error`}
              role="alert"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor={fieldId("color")}>Color (optional)</Label>
          <Input
            id={fieldId("color")}
            className="mt-2 rounded-sm"
            value={values.color}
            onChange={(event) => setField("color", event.target.value)}
            disabled={submitting}
            placeholder="#1d2a44"
            {...fieldAria("color", true)}
          />
          {errors.color ? (
            <p
              id={`${fieldId("color")}-error`}
              role="alert"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {errors.color}
            </p>
          ) : (
            <p
              id={`${fieldId("color")}-hint`}
              className="mt-1.5 text-xs text-muted-foreground"
            >
              Hex color used to render the keycap palette.
            </p>
          )}
        </div>

        <div>
          <Label htmlFor={fieldId("price")}>Price</Label>
          <Input
            id={fieldId("price")}
            type="number"
            inputMode="decimal"
            min={0.01}
            step={0.01}
            className="mt-2 rounded-sm"
            value={values.price}
            onChange={(event) => setField("price", event.target.value)}
            disabled={submitting}
            {...fieldAria("price")}
          />
          {errors.price && (
            <p
              id={`${fieldId("price")}-error`}
              role="alert"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {errors.price}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor={fieldId("currency")}>Currency</Label>
          <Input
            id={fieldId("currency")}
            className="mt-2 rounded-sm"
            value={values.currency}
            onChange={(event) =>
              setField("currency", event.target.value.toUpperCase())
            }
            disabled={submitting}
            maxLength={3}
            {...fieldAria("currency")}
          />
          {errors.currency && (
            <p
              id={`${fieldId("currency")}-error`}
              role="alert"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {errors.currency}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor={fieldId("stock")}>Stock</Label>
          <Input
            id={fieldId("stock")}
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            className="mt-2 rounded-sm"
            value={values.stock}
            onChange={(event) => setField("stock", event.target.value)}
            disabled={submitting}
            {...fieldAria("stock", true)}
          />
          {errors.stock ? (
            <p
              id={`${fieldId("stock")}-error`}
              role="alert"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {errors.stock}
            </p>
          ) : (
            <p
              id={`${fieldId("stock")}-hint`}
              className="mt-1.5 text-xs text-muted-foreground"
            >
              Total units on hand; cannot be lower than reserved units.
            </p>
          )}
        </div>

        <div>
          <Label htmlFor={fieldId("layout")}>Layout (optional)</Label>
          <Select
            id={fieldId("layout")}
            className="mt-2 rounded-sm"
            value={values.layout}
            onChange={(event) => setField("layout", event.target.value)}
            disabled={submitting}
            {...fieldAria("layout")}
          >
            <option value="">Use product setting</option>
            {LAYOUT_OPTIONS.map((layout) => (
              <option key={layout} value={layout}>
                {layout}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label htmlFor={fieldId("switchType")}>Switch (optional)</Label>
          <Select
            id={fieldId("switchType")}
            className="mt-2 rounded-sm"
            value={values.switchType}
            onChange={(event) => setField("switchType", event.target.value)}
            disabled={submitting}
            {...fieldAria("switchType")}
          >
            <option value="">Use product setting</option>
            {SWITCH_OPTIONS.map((switchType) => (
              <option key={switchType} value={switchType}>
                {switchType}
              </option>
            ))}
          </Select>
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <Label htmlFor={fieldId("imageUrl")}>Image URL (optional)</Label>
          <Input
            id={fieldId("imageUrl")}
            className="mt-2 rounded-sm"
            value={values.imageUrl}
            onChange={(event) => setField("imageUrl", event.target.value)}
            disabled={submitting}
            placeholder="/uploads/keyboard-graphite.png"
            {...fieldAria("imageUrl")}
          />
          {errors.imageUrl && (
            <p
              id={`${fieldId("imageUrl")}-error`}
              role="alert"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {errors.imageUrl}
            </p>
          )}
        </div>
      </div>

      {formError && (
        <p
          role="alert"
          className="border border-red-600/30 bg-red-600/5 px-3 py-2 text-sm text-red-600 dark:text-red-400 rounded-sm"
        >
          {formError}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          variant="solid"
          size="sm"
          className="rounded-sm"
          disabled={submitting}
        >
          {submitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          {submitting
            ? "Saving…"
            : variant
              ? "Save variant"
              : "Add variant"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-sm"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function VariantManager({
  product,
  onProductsChanged,
}: {
  product: AdminProduct;
  onProductsChanged: () => void;
}) {
  const [variants, setVariants] = useState<AdminVariant[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [formState, setFormState] = useState<
    { mode: "new" } | { mode: "edit"; variant: AdminVariant } | null
  >(null);
  const [formNonce, setFormNonce] = useState(0);
  const [confirmDeactivateId, setConfirmDeactivateId] = useState<string | null>(
    null,
  );
  const [deactivatingId, setDeactivatingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setVariants(null);
    setError(null);
    adminService
      .listVariants(product.id)
      .then((result) => {
        if (active) setVariants(result);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error && reason.message
              ? reason.message
              : "Variants could not be loaded.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [product.id, reloadKey]);

  function handleSaved(saved: AdminVariant) {
    setVariants((current) => {
      if (!current) return [saved];
      const exists = current.some((item) => item.id === saved.id);
      return exists
        ? current.map((item) => (item.id === saved.id ? saved : item))
        : [...current, saved];
    });
    setFormState(null);
    setActionError(null);
    onProductsChanged();
  }

  async function deactivate(variant: AdminVariant) {
    if (deactivatingId) return;
    setDeactivatingId(variant.id);
    setActionError(null);
    try {
      await adminService.deactivateVariant(product.id, variant.id);
      setVariants((current) =>
        current
          ? current.map((item) =>
              item.id === variant.id ? { ...item, active: false } : item,
            )
          : current,
      );
      setConfirmDeactivateId(null);
      onProductsChanged();
    } catch (reason) {
      setActionError(
        reason instanceof Error && reason.message
          ? reason.message
          : `Variant ${variant.sku} could not be deactivated.`,
      );
    } finally {
      setDeactivatingId(null);
    }
  }

  return (
    <section
      aria-labelledby="variants-heading"
      className="border border-border bg-surface/30 p-5 sm:p-6 rounded-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="variants-heading" className="text-lg font-medium">
            Variants
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Variants define stock, SKU, colorway, and per-variant pricing. At
            least one active variant is needed to sell the product.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-sm"
          onClick={() => {
            setFormNonce((nonce) => nonce + 1);
            setFormState({ mode: "new" });
          }}
          disabled={formState?.mode === "new"}
        >
          <Plus aria-hidden="true" />
          Add variant
        </Button>
      </div>

      {actionError && (
        <p
          role="alert"
          className="mt-4 border border-red-600/30 bg-red-600/5 px-3 py-2 text-sm text-red-600 dark:text-red-400 rounded-sm"
        >
          {actionError}
        </p>
      )}

      {formState?.mode === "new" && (
        <VariantEditorForm
          key={`new-${formNonce}`}
          productId={product.id}
          onSaved={handleSaved}
          onCancel={() => setFormState(null)}
        />
      )}

      {error ? (
        <div
          role="alert"
          className="mt-4 border border-red-600/30 bg-red-600/5 p-4 text-sm rounded-sm"
        >
          <p className="text-muted-foreground">{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 rounded-sm"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Try again
          </Button>
        </div>
      ) : variants === null ? (
        <p
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"
        >
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Loading variants…
        </p>
      ) : variants.length === 0 ? (
        <div className="mt-4 border border-dashed border-border px-5 py-8 text-center rounded-sm">
          <p className="text-sm font-medium">No variants yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Add a variant with a unique SKU and stock so this product can be
            purchased.
          </p>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto border border-border rounded-sm">
          <table className="w-full min-w-[44rem] border-collapse text-sm">
            <caption className="sr-only">
              Variants for {product.name}
            </caption>
            <thead className="border-b border-border bg-surface/50">
              <tr className="text-left text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Variant
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Configuration
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Price
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Stock
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Status
                </th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {variants.map((variant) => {
                const available = Math.max(
                  0,
                  variant.stock - variant.reserved,
                );
                const editing =
                  formState?.mode === "edit" &&
                  formState.variant.id === variant.id;
                return (
                  <VariantRow
                    key={variant.id}
                    variant={variant}
                    available={available}
                    editing={editing}
                    confirmDeactivate={confirmDeactivateId === variant.id}
                    deactivating={deactivatingId === variant.id}
                    onEdit={() => {
                      setFormNonce((nonce) => nonce + 1);
                      setFormState({ mode: "edit", variant });
                    }}
                    onAskDeactivate={() =>
                      setConfirmDeactivateId(variant.id)
                    }
                    onCancelDeactivate={() => setConfirmDeactivateId(null)}
                    onConfirmDeactivate={() => void deactivate(variant)}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {formState?.mode === "edit" && (
        <VariantEditorForm
          key={`edit-${formState.variant.id}-${formNonce}`}
          productId={product.id}
          variant={formState.variant}
          onSaved={handleSaved}
          onCancel={() => setFormState(null)}
        />
      )}
    </section>
  );
}

function VariantRow({
  variant,
  available,
  editing,
  confirmDeactivate,
  deactivating,
  onEdit,
  onAskDeactivate,
  onCancelDeactivate,
  onConfirmDeactivate,
}: {
  variant: AdminVariant;
  available: number;
  editing: boolean;
  confirmDeactivate: boolean;
  deactivating: boolean;
  onEdit: () => void;
  onAskDeactivate: () => void;
  onCancelDeactivate: () => void;
  onConfirmDeactivate: () => void;
}) {
  return (
    <tr
      aria-busy={deactivating}
      className={editing ? "bg-surface/60" : "transition-colors hover:bg-surface/40"}
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          {variant.color && HEX_COLOR.test(variant.color) && (
            <span
              aria-hidden="true"
              className="inline-block size-3.5 shrink-0 border border-border rounded-sm"
              style={{ backgroundColor: variant.color }}
            />
          )}
          <div>
            <p className="font-medium">{variant.name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{variant.sku}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-xs text-muted-foreground">
        {[variant.layout, variant.switchType].filter(Boolean).join(" · ") ||
          "Product defaults"}
      </td>
      <td className="whitespace-nowrap px-4 py-3 tabular-nums">
        {formatPrice(variant.price)}
      </td>
      <td className="px-4 py-3 tabular-nums">
        <span>{available} available</span>
        {variant.reserved > 0 && (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {variant.reserved} reserved · {variant.stock} on hand
          </p>
        )}
      </td>
      <td className="px-4 py-3">
        <Badge variant={variant.active ? "default" : "muted"}>
          {variant.active ? "Active" : "Deactivated"}
        </Badge>
      </td>
      <td className="px-4 py-3 text-right">
        {variant.active ? (
          confirmDeactivate ? (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <span className="text-xs text-muted-foreground">
                Deactivate permanently?
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-sm border-red-600/40 text-red-600 hover:border-red-600 dark:text-red-400"
                onClick={onConfirmDeactivate}
                disabled={deactivating}
              >
                {deactivating && (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                )}
                Confirm
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-sm"
                onClick={onCancelDeactivate}
                disabled={deactivating}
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
                className="rounded-sm"
                onClick={onEdit}
              >
                Edit
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-sm"
                onClick={onAskDeactivate}
              >
                Deactivate
              </Button>
            </div>
          )
        ) : (
          <span className="text-xs text-muted-foreground">Unavailable</span>
        )}
      </td>
    </tr>
  );
}
