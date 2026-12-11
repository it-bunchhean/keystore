import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  description?: string;
  as?: "h1" | "h2";
  className?: string;
}

/** Centered title + supporting copy, shared by every marketing section. */
export function SectionHeading({
  title,
  description,
  as: Tag = "h2",
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("mx-auto max-w-2xl text-center", className)}>
      <Tag className="text-balance text-4xl font-medium leading-[1.08] tracking-tightest sm:text-5xl">
        {title}
      </Tag>
      {description && (
        <p className="mx-auto mt-5 max-w-lg text-balance text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
