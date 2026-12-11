import { cn } from "@/lib/utils";
import type { Colorway, KeyboardLayout } from "@/types";
import { KeyboardIllustration } from "./keyboard-illustration";

interface KeyboardImageProps {
  layout: KeyboardLayout;
  colorway: Colorway;
  /** "tilt" mimics a studio photograph; "flat" is a plain top-down view. */
  view?: "tilt" | "flat";
  title?: string;
  className?: string;
  /** Applies a gentle lift when an ancestor with the `group` class is hovered. */
  interactive?: boolean;
}

/**
 * The gray "photo stage" used for hero, cards and product pages.
 * Keeps one consistent frame around every keyboard render.
 */
export function KeyboardImage({
  layout,
  colorway,
  view = "tilt",
  title,
  className,
  interactive = false,
}: KeyboardImageProps) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-stage",
        className,
      )}
      style={{ perspective: "1100px" }}
    >
      <div
        className={cn(
          "w-[84%] drop-shadow-[0_26px_22px_rgba(0,0,0,0.16)] transition-transform duration-500 ease-out",
          view === "tilt"
            ? "[transform:rotateX(46deg)_rotateZ(-16deg)]"
            : "[transform:none]",
          interactive &&
            (view === "tilt"
              ? "group-hover:[transform:rotateX(46deg)_rotateZ(-16deg)_scale(1.05)]"
              : "group-hover:scale-105"),
        )}
      >
        <KeyboardIllustration
          layout={layout}
          colorway={colorway}
          title={title}
          className="h-auto w-full"
        />
      </div>
    </div>
  );
}
