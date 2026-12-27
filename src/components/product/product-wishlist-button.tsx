"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductWishlistButton({ name }: { name: string }) {
  const [saved, setSaved] = useState(false);

  return (
    <button
      type="button"
      aria-label={saved ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
      aria-pressed={saved}
      onClick={() => setSaved((value) => !value)}
      className="flex size-11 items-center justify-center bg-background/95 text-foreground shadow-sm transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <Heart className={cn("size-4", saved && "fill-brand text-brand")} aria-hidden="true" />
    </button>
  );
}
