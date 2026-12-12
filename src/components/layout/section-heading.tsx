import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  description?: string;
  /** Small uppercase label shown above the title, e.g. "01 — The craft". */
  eyebrow?: string;
  as?: "h1" | "h2";
  align?: "center" | "left";
  className?: string;
}

/** Shared section title + supporting copy. Centers by default. */
export function SectionHeading({
  title,
  description,
  eyebrow,
  as: Tag = "h2",
  align = "center",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "max-w-2xl",
        centered ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      <Tag
        className={cn(
          "text-balance text-4xl font-medium leading-[1.08] tracking-tightest sm:text-5xl",
          eyebrow && "mt-5",
        )}
      >
        {title}
      </Tag>
      {description && (
        <p
          className={cn(
            "mt-5 max-w-lg text-balance text-sm leading-relaxed text-muted-foreground sm:text-base",
            centered && "mx-auto",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
