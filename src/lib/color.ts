/**
 * Lighten (positive) or darken (negative) a #rrggbb color.
 * `amount` is a percentage from -100 to 100.
 */
export function shade(hex: string, amount: number): string {
  const value = hex.replace("#", "");
  const channels = [0, 2, 4].map((start) =>
    parseInt(value.slice(start, start + 2), 16),
  );
  const target = amount < 0 ? 0 : 255;
  const ratio = Math.abs(amount) / 100;

  const mixed = channels.map((channel) =>
    Math.round(channel + (target - channel) * ratio),
  );

  return `#${mixed.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}
