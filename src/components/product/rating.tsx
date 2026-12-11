import { Star } from "lucide-react";

interface RatingProps {
  value: number;
  count: number;
}

export function Rating({ value, count }: RatingProps) {
  return (
    <p
      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
      aria-label={`Rated ${value} out of 5 from ${count} reviews`}
    >
      <Star className="size-3.5 fill-foreground text-foreground" aria-hidden="true" />
      <span className="font-medium text-foreground">{value.toFixed(1)}</span>
      <span>({count})</span>
    </p>
  );
}
