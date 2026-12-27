import Image from "next/image";
import { cn } from "@/lib/utils";

interface KeyboardImageProps {
  src?: string;
  title?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export function KeyboardImage({
  src,
  title,
  className,
  priority = false,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
}: KeyboardImageProps) {
  return (
    <div className={cn("relative overflow-hidden bg-stage", className)}>
      {src && (
        <Image
          src={src}
          alt={title ?? ""}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover"
        />
      )}
    </div>
  );
}
