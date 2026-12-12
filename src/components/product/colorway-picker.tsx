"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Colorway } from "@/types";

interface ColorwayPickerProps {
  colorways: Colorway[];
  value: string;
  onChange: (id: string) => void;
}

export function ColorwayPicker({ colorways, value, onChange }: ColorwayPickerProps) {
  return (
    <div role="radiogroup" aria-label="Colorway" className="flex flex-wrap gap-3">
      {colorways.map((colorway) => {
        const selected = colorway.id === value;
        return (
          <button
            key={colorway.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={colorway.name}
            onClick={() => onChange(colorway.id)}
            className={cn(
              "group flex items-center gap-2.5 rounded-none border px-3 py-2 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              selected
                ? "border-foreground shadow-soft"
                : "border-border hover:border-foreground/50",
            )}
          >
            <span
              className="relative flex size-5 items-center justify-center rounded-full border border-black/10"
              style={{ backgroundColor: colorway.case }}
            >
              <span
                className="absolute bottom-0 right-0 size-2.5 rounded-full border border-white"
                style={{ backgroundColor: colorway.accent }}
              />
              {selected && (
                <Check
                  className="size-3"
                  style={{ color: colorway.legend }}
                  aria-hidden="true"
                />
              )}
            </span>
            {colorway.name}
          </button>
        );
      })}
    </div>
  );
}
