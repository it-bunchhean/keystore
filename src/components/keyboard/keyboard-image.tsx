import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Colorway, KeyboardLayout } from "@/types";
import { KeyboardIllustration } from "./keyboard-illustration";

interface KeyboardImageProps {
  layout: KeyboardLayout;
  colorway: Colorway;
  src?: string;
  view?: "tilt" | "flat";
  title?: string;
  className?: string;
  /** @deprecated Hover effects were removed. Kept so existing callers don't break. */
  interactive?: boolean;
  priority?: boolean;
  sizes?: string;
}

export function KeyboardImage({
  layout,
  colorway,
  src,
  view = "tilt",
  title,
  className,
  priority = false,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
}: KeyboardImageProps) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-stage",
        className,
      )}
      style={src ? undefined : { perspective: "1100px" }}
    >
      {src ? (
        <Image
          src={src}
          alt={title ?? ""}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover"
        />
      ) : (
        <div
          className={cn(
            "w-[84%] drop-shadow-[0_28px_26px_rgba(0,0,0,0.14)]",
            view === "flat" && "[transform:none]",
          )}
        >
          <KeyboardIllustration
            layout={layout}
            colorway={colorway}
            title={title}
            className="h-auto w-full"
          />
        </div>
      )}
    </div>
  );
}
