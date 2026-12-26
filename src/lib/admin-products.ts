import type {
  AdminProduct,
  AdminProductInput,
  InventoryStatus,
  KeyboardLayout,
  Product,
  ProductSpec,
  SwitchType,
} from "@/types";

export const LAYOUT_OPTIONS: KeyboardLayout[] = [
  "60%",
  "65%",
  "75%",
  "TKL",
  "96%",
  "100%",
];

export const SWITCH_OPTIONS: SwitchType[] = ["Linear", "Tactile", "Clicky"];

export const PRODUCT_BADGE_OPTIONS: {
  value: NonNullable<Product["badge"]>;
  label: string;
}[] = [
  { value: "New", label: "New" },
  { value: "Bestseller", label: "Bestseller" },
  { value: "Limited", label: "Limited" },
];

export const PRODUCT_STATUS_LABELS: Record<InventoryStatus, string> = {
  active: "Active",
  draft: "Draft",
  archived: "Archived",
};

export interface ProductFormValues {
  name: string;
  brand: string;
  slug: string;
  tagline: string;
  description: string;
  price: string;
  currency: string;
  layout: string;
  switchType: string;
  categoryId: string;
  status: InventoryStatus;
  featured: boolean;
  badge: string;
  highlights: string;
  specs: string;
  images: string;
}

export type ProductFormErrors = Partial<
  Record<keyof ProductFormValues, string>
>;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CURRENCY_PATTERN = /^[A-Za-z]{3}$/;

export function emptyProductForm(categoryId = ""): ProductFormValues {
  return {
    name: "",
    brand: "",
    slug: "",
    tagline: "",
    description: "",
    price: "",
    currency: "USD",
    layout: "",
    switchType: "",
    categoryId,
    status: "draft",
    featured: false,
    badge: "",
    highlights: "",
    specs: "",
    images: "",
  };
}

export function productToFormValues(
  product: AdminProduct,
  fallbackCategoryId = "1",
): ProductFormValues {
  return {
    name: product.name,
    brand: product.brand ?? "",
    slug: product.slug,
    tagline: product.tagline ?? "",
    description: product.description ?? "",
    price: String(product.price),
    currency: product.currency,
    layout: product.layout ?? "",
    switchType: product.switchType ?? "",
    categoryId: product.categoryId ?? fallbackCategoryId,
    status: product.status,
    featured: product.featured,
    badge: product.badge ?? "",
    highlights: product.highlights.join("\n"),
    specs: product.specs
      .map((spec) => `${spec.label}: ${spec.value}`)
      .join("\n"),
    images: product.images.join("\n"),
  };
}

export function splitLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function parseSpecLines(value: string): ProductSpec[] {
  return splitLines(value).flatMap((line) => {
    const separator = line.indexOf(":");
    if (separator === -1) return [];
    const label = line.slice(0, separator).trim();
    const specValue = line.slice(separator + 1).trim();
    if (!label || !specValue) return [];
    return [{ label, value: specValue }];
  });
}

export function hasMalformedSpecLine(value: string): boolean {
  return splitLines(value).some((line) => {
    const separator = line.indexOf(":");
    if (separator === -1) return true;
    return !line.slice(0, separator).trim() || !line.slice(separator + 1).trim();
  });
}

function isLayout(value: string): value is KeyboardLayout {
  return (LAYOUT_OPTIONS as string[]).includes(value);
}

function isSwitchType(value: string): value is SwitchType {
  return (SWITCH_OPTIONS as string[]).includes(value);
}

function isBadge(value: string): value is NonNullable<Product["badge"]> {
  return PRODUCT_BADGE_OPTIONS.some((option) => option.value === value);
}

export function validateProductForm(
  values: ProductFormValues,
  categories: { id: string }[],
): ProductFormErrors {
  const errors: ProductFormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Enter a product name.";
  } else if (values.name.trim().length > 160) {
    errors.name = "Keep the product name under 160 characters.";
  }

  if (values.brand.trim().length > 100) {
    errors.brand = "Keep the brand under 100 characters.";
  }

  if (!values.slug.trim()) {
    errors.slug = "Enter a URL slug.";
  } else if (values.slug.trim().length > 180) {
    errors.slug = "Keep the slug under 180 characters.";
  } else if (!SLUG_PATTERN.test(values.slug.trim())) {
    errors.slug = "Use lowercase letters, numbers, and single hyphens.";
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
    errors.currency = "Use a three-letter currency code, like USD.";
  }

  if (values.layout && !isLayout(values.layout)) {
    errors.layout = "Choose a supported layout.";
  }
  if (values.switchType && !isSwitchType(values.switchType)) {
    errors.switchType = "Choose a supported switch type.";
  }

  if (!values.categoryId) {
    errors.categoryId = "Create or choose a category.";
  } else if (!categories.some((category) => category.id === values.categoryId)) {
    errors.categoryId = "Choose an active category.";
  }

  if (!PRODUCT_STATUS_LABELS[values.status]) {
    errors.status = "Choose a product status.";
  }

  if (values.badge && !isBadge(values.badge)) {
    errors.badge = "Choose a supported badge.";
  }

  const highlights = splitLines(values.highlights);
  if (highlights.length > 20) {
    errors.highlights = "Add at most 20 highlights.";
  }

  if (hasMalformedSpecLine(values.specs)) {
    errors.specs = "Write each spec as Label: Value on its own line.";
  } else if (parseSpecLines(values.specs).length > 50) {
    errors.specs = "Add at most 50 specifications.";
  }

  const images = splitLines(values.images);
  if (images.length > 20) {
    errors.images = "Add at most 20 image paths or URLs.";
  } else if (images.some((image) => image.length > 2048)) {
    errors.images = "Each image path or URL must be under 2048 characters.";
  }

  return errors;
}

export function formValuesToProductInput(
  values: ProductFormValues,
): AdminProductInput {
  return {
    name: values.name.trim(),
    brand: values.brand.trim() || null,
    slug: values.slug.trim(),
    tagline: values.tagline.trim() || null,
    description: values.description.trim() || null,
    price: Number(values.price),
    currency: values.currency.trim().toUpperCase() || "USD",
    layout: values.layout && isLayout(values.layout) ? values.layout : null,
    switchType:
      values.switchType && isSwitchType(values.switchType)
        ? values.switchType
        : null,
    categoryId: values.categoryId,
    highlights: splitLines(values.highlights),
    specs: parseSpecLines(values.specs),
    images: splitLines(values.images),
    featured: values.featured,
    badge: values.badge && isBadge(values.badge) ? values.badge : null,
    status: values.status,
  };
}
