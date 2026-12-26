"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { adminService } from "@/services";
import { INVENTORY_STATUS_OPTIONS } from "@/lib/admin";
import {
  LAYOUT_OPTIONS,
  PRODUCT_BADGE_OPTIONS,
  SWITCH_OPTIONS,
  emptyProductForm,
  formValuesToProductInput,
  productToFormValues,
  validateProductForm,
  type ProductFormErrors,
  type ProductFormValues,
} from "@/lib/admin-products";
import type { AdminCategory, AdminProduct } from "@/types";

interface ProductFormProps {
  product?: AdminProduct;
  categories: AdminCategory[];
  onCancel: () => void;
  onSaved: (product: AdminProduct) => void;
  onCategoryCreated: (category: AdminCategory) => void;
}

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

function Field({
  id,
  label,
  error,
  hint,
  required = false,
  children,
  className,
}: FieldProps) {
  return (
    <div className={className}>
      <Label htmlFor={id} className="flex items-baseline gap-1">
        {label}
        {required && (
          <span className="text-xs font-normal text-muted-foreground">
            (required)
          </span>
        )}
      </Label>
      <div className="mt-2">{children}</div>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-xs text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

interface CategoryQuickFormProps {
  onCreated: (category: AdminCategory) => void;
  onCancel: () => void;
}

function CategoryQuickForm({ onCreated, onCancel }: CategoryQuickFormProps) {
  const baseId = useId();
  const id = (field: string) => `${baseId}-category-${field}`;
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function updateName(value: string) {
    setName(value);
    if (!slugTouched) {
      setSlug(
        value
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, ""),
      );
    }
    setErrors((current) => ({ ...current, name: "", slug: "" }));
    setFormError(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);

    const nextErrors: Record<string, string> = {};
    if (!name.trim()) {
      nextErrors.name = "Enter a category name.";
    } else if (name.trim().length > 100) {
      nextErrors.name = "Keep the category name under 100 characters.";
    }
    if (!slug.trim()) {
      nextErrors.slug = "Enter a category slug.";
    } else if (!SLUG_PATTERN.test(slug.trim()) || slug.trim().length > 180) {
      nextErrors.slug = "Use lowercase letters, numbers, and single hyphens.";
    }
    if (description.trim().length > 500) {
      nextErrors.description = "Keep the description under 500 characters.";
    }
    setErrors(nextErrors);
    const firstInvalid = (["name", "slug", "description"] as const).find(
      (field) => nextErrors[field],
    );
    if (firstInvalid) {
      document.getElementById(id(firstInvalid))?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const category = await adminService.createCategory({
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim() || null,
      });
      onCreated(category);
    } catch (reason) {
      setFormError(
        reason instanceof Error && reason.message
          ? reason.message
          : "The category could not be created.",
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
      className="mt-3 space-y-4 border border-dashed border-border bg-background p-4"
    >
      <p className="text-sm font-medium">New category</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor={id("name")}>Name</Label>
          <Input
            id={id("name")}
            className="mt-2 rounded-none"
            value={name}
            onChange={(event) => updateName(event.target.value)}
            disabled={submitting}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? `${id("name")}-error` : undefined}
          />
          {errors.name && (
            <p
              id={`${id("name")}-error`}
              role="alert"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {errors.name}
            </p>
          )}
        </div>
        <div>
          <Label htmlFor={id("slug")}>Slug</Label>
          <Input
            id={id("slug")}
            className="mt-2 rounded-none"
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value);
              setErrors((current) => ({ ...current, slug: "" }));
              setFormError(null);
            }}
            disabled={submitting}
            placeholder="keyboards"
            aria-invalid={errors.slug ? true : undefined}
            aria-describedby={errors.slug ? `${id("slug")}-error` : undefined}
          />
          {errors.slug && (
            <p
              id={`${id("slug")}-error`}
              role="alert"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {errors.slug}
            </p>
          )}
        </div>
      </div>
      <div>
        <Label htmlFor={id("description")}>Description (optional)</Label>
        <Input
          id={id("description")}
          className="mt-2 rounded-none"
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            setErrors((current) => ({ ...current, description: "" }));
            setFormError(null);
          }}
          disabled={submitting}
        />
        {errors.description && (
          <p
            id={`${id("description")}-error`}
            role="alert"
            className="mt-1.5 text-xs text-red-600 dark:text-red-400"
          >
            {errors.description}
          </p>
        )}
      </div>
      {formError && (
        <p
          role="alert"
          className="border border-red-600/30 bg-red-600/5 px-3 py-2 text-xs text-red-600 dark:text-red-400"
        >
          {formError}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          variant="solid"
          size="sm"
          className="rounded-none"
          disabled={submitting}
        >
          {submitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          {submitting ? "Creating…" : "Create category"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-none"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function ProductForm({
  product,
  categories,
  onCancel,
  onSaved,
  onCategoryCreated,
}: ProductFormProps) {
  const baseId = useId();
  const fieldId = (field: string) => `${baseId}-product-${field}`;
  const [values, setValues] = useState<ProductFormValues>(() =>
    product
      ? productToFormValues(product, categories[0]?.id ?? "")
      : emptyProductForm(categories[0]?.id ?? ""),
  );
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [categoryFormOpen, setCategoryFormOpen] = useState(false);

  const mode = product ? "edit" : "create";

  function setField<K extends keyof ProductFormValues>(
    field: K,
    value: ProductFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError(null);
  }

  function fieldAria(field: keyof ProductFormValues, hasHint = false) {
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

  function handleCategoryCreated(category: AdminCategory) {
    onCategoryCreated(category);
    setField("categoryId", category.id);
    setErrors((current) => ({ ...current, categoryId: undefined }));
    setCategoryFormOpen(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);

    const nextErrors = validateProductForm(values, categories);
    setErrors(nextErrors);
    const order: (keyof ProductFormValues)[] = [
      "name",
      "slug",
      "price",
      "currency",
      "categoryId",
      "layout",
      "switchType",
      "status",
      "badge",
      "highlights",
      "specs",
      "images",
    ];
    const firstInvalid = order.find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const input = formValuesToProductInput(values);
      const saved = product
        ? await adminService.updateProduct(product.id, input)
        : await adminService.createProduct(input);
      onSaved(saved);
    } catch (reason) {
      setFormError(
        reason instanceof Error && reason.message
          ? reason.message
          : mode === "create"
            ? "The product could not be created."
            : "The product could not be saved.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="product-form-heading"
      className="border border-border bg-surface/30 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="product-form-heading" className="text-xl font-medium">
          {mode === "create" ? "New product" : `Edit ${product?.name ?? "product"}`}
        </h2>
        <p className="text-xs text-muted-foreground">
          {mode === "create"
            ? "Draft products stay hidden from the storefront until activated."
            : "Changes are published to the storefront immediately for active products."}
        </p>
      </div>

      <form
        onSubmit={submit}
        noValidate
        aria-busy={submitting}
        className="mt-6 space-y-6"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id={fieldId("name")}
            label="Name"
            required
            error={errors.name}
          >
            <Input
              id={fieldId("name")}
              className="rounded-none"
              value={values.name}
              onChange={(event) => setField("name", event.target.value)}
              disabled={submitting}
              maxLength={160}
              {...fieldAria("name")}
            />
          </Field>

          <Field
            id={fieldId("slug")}
            label="Slug"
            required
            error={errors.slug}
            hint="Lowercase letters, numbers, and hyphens. Used in the storefront URL."
          >
            <Input
              id={fieldId("slug")}
              className="rounded-none"
              value={values.slug}
              onChange={(event) => setField("slug", event.target.value)}
              disabled={submitting}
              maxLength={180}
              placeholder="core-65"
              {...fieldAria("slug", true)}
            />
          </Field>

          <Field id={fieldId("brand")} label="Brand" error={errors.brand}>
            <Input
              id={fieldId("brand")}
              className="rounded-none"
              value={values.brand}
              onChange={(event) => setField("brand", event.target.value)}
              disabled={submitting}
              maxLength={100}
              {...fieldAria("brand")}
            />
          </Field>

          <Field
            id={fieldId("tagline")}
            label="Tagline"
            error={errors.tagline}
          >
            <Input
              id={fieldId("tagline")}
              className="rounded-none"
              value={values.tagline}
              onChange={(event) => setField("tagline", event.target.value)}
              disabled={submitting}
              {...fieldAria("tagline")}
            />
          </Field>

          <Field
            id={fieldId("price")}
            label="Price"
            required
            error={errors.price}
          >
            <Input
              id={fieldId("price")}
              type="number"
              inputMode="decimal"
              min={0.01}
              step={0.01}
              className="rounded-none"
              value={values.price}
              onChange={(event) => setField("price", event.target.value)}
              disabled={submitting}
              {...fieldAria("price")}
            />
          </Field>

          <Field
            id={fieldId("currency")}
            label="Currency"
            error={errors.currency}
            hint="Three-letter ISO code, defaults to USD."
          >
            <Input
              id={fieldId("currency")}
              className="rounded-none"
              value={values.currency}
              onChange={(event) =>
                setField("currency", event.target.value.toUpperCase())
              }
              disabled={submitting}
              maxLength={3}
              {...fieldAria("currency", true)}
            />
          </Field>

          <Field
            id={fieldId("layout")}
            label="Layout"
            error={errors.layout}
          >
            <Select
              id={fieldId("layout")}
              className="rounded-none"
              value={values.layout}
              onChange={(event) => setField("layout", event.target.value)}
              disabled={submitting}
              {...fieldAria("layout")}
            >
              <option value="">Not specified</option>
              {LAYOUT_OPTIONS.map((layout) => (
                <option key={layout} value={layout}>
                  {layout}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            id={fieldId("switchType")}
            label="Switch type"
            error={errors.switchType}
          >
            <Select
              id={fieldId("switchType")}
              className="rounded-none"
              value={values.switchType}
              onChange={(event) => setField("switchType", event.target.value)}
              disabled={submitting}
              {...fieldAria("switchType")}
            >
              <option value="">Not specified</option>
              {SWITCH_OPTIONS.map((switchType) => (
                <option key={switchType} value={switchType}>
                  {switchType}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            id={fieldId("categoryId")}
            label="Category"
            required
            error={errors.categoryId}
            hint={
              categories.length === 0
                ? "Create a category before saving a product."
                : "Only active categories are available."
            }
            className="sm:col-span-2"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Select
                id={fieldId("categoryId")}
                className="rounded-none sm:max-w-sm"
                value={values.categoryId}
                onChange={(event) =>
                  setField("categoryId", event.target.value)
                }
                disabled={submitting || categories.length === 0}
                {...fieldAria("categoryId", true)}
              >
                {categories.length === 0 ? (
                  <option value="">No categories yet</option>
                ) : (
                  <>
                    <option value="">Choose a category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </>
                )}
              </Select>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-none"
                onClick={() => setCategoryFormOpen((open) => !open)}
                disabled={submitting}
                aria-expanded={categoryFormOpen}
              >
                <Plus aria-hidden="true" />
                New category
              </Button>
            </div>
          </Field>

          <Field
            id={fieldId("status")}
            label="Status"
            error={errors.status}
          >
            <Select
              id={fieldId("status")}
              className="rounded-none"
              value={values.status}
              onChange={(event) =>
                setField(
                  "status",
                  event.target.value as ProductFormValues["status"],
                )
              }
              disabled={submitting}
              {...fieldAria("status")}
            >
              {INVENTORY_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field id={fieldId("badge")} label="Badge" error={errors.badge}>
            <Select
              id={fieldId("badge")}
              className="rounded-none"
              value={values.badge}
              onChange={(event) => setField("badge", event.target.value)}
              disabled={submitting}
              {...fieldAria("badge")}
            >
              <option value="">No badge</option>
              {PRODUCT_BADGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <div className="flex items-center gap-2 sm:col-span-2">
            <input
              id={fieldId("featured")}
              type="checkbox"
              className="size-4 accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              checked={values.featured}
              onChange={(event) =>
                setField("featured", event.target.checked)
              }
              disabled={submitting}
            />
            <Label htmlFor={fieldId("featured")}>
              Feature this product on the homepage
            </Label>
          </div>

          <Field
            id={fieldId("description")}
            label="Description"
            error={errors.description}
            className="sm:col-span-2"
          >
            <Textarea
              id={fieldId("description")}
              className="rounded-none"
              rows={4}
              value={values.description}
              onChange={(event) => setField("description", event.target.value)}
              disabled={submitting}
              {...fieldAria("description")}
            />
          </Field>

          <Field
            id={fieldId("highlights")}
            label="Highlights"
            error={errors.highlights}
            hint="One highlight per line (up to 20)."
          >
            <Textarea
              id={fieldId("highlights")}
              className="rounded-none"
              rows={4}
              value={values.highlights}
              onChange={(event) => setField("highlights", event.target.value)}
              disabled={submitting}
              {...fieldAria("highlights", true)}
            />
          </Field>

          <Field
            id={fieldId("specs")}
            label="Specifications"
            error={errors.specs}
            hint="One per line as Label: Value, for example Weight: 820 g."
          >
            <Textarea
              id={fieldId("specs")}
              className="rounded-none"
              rows={4}
              value={values.specs}
              onChange={(event) => setField("specs", event.target.value)}
              disabled={submitting}
              {...fieldAria("specs", true)}
            />
          </Field>

          <Field
            id={fieldId("images")}
            label="Images"
            error={errors.images}
            hint="One image path or URL per line (up to 20). Leave empty to use the illustration."
            className="sm:col-span-2"
          >
            <Textarea
              id={fieldId("images")}
              className="rounded-none"
              rows={3}
              value={values.images}
              onChange={(event) => setField("images", event.target.value)}
              disabled={submitting}
              placeholder="/uploads/keyboard.png"
              {...fieldAria("images", true)}
            />
          </Field>
        </div>

        {formError && (
          <p
            role="alert"
            className="border border-red-600/30 bg-red-600/5 px-4 py-3 text-sm text-red-600 dark:text-red-400"
          >
            {formError}
          </p>
        )}

        <div className="flex flex-wrap gap-3 border-t border-border pt-5">
          <Button
            type="submit"
            variant="solid"
            className="rounded-none"
            disabled={submitting}
          >
            {submitting && (
              <Loader2 className="animate-spin" aria-hidden="true" />
            )}
            {submitting
              ? "Saving…"
              : mode === "create"
                ? "Create product"
                : "Save changes"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="rounded-none"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        </div>
      </form>

      {categoryFormOpen && (
        <CategoryQuickForm
          onCreated={handleCategoryCreated}
          onCancel={() => setCategoryFormOpen(false)}
        />
      )}
    </section>
  );
}
