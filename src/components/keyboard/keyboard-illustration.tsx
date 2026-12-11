import { shade } from "@/lib/color";
import { keyboardLayouts } from "@/lib/keyboard-layouts";
import type { Colorway, KeyboardLayout } from "@/types";

const UNIT = 44;
const GAP = 4;
const PADDING = 26;
const CASE_DEPTH = 12;

interface KeyboardIllustrationProps {
  layout: KeyboardLayout;
  colorway: Colorway;
  className?: string;
  title?: string;
}

type KeyKind = "alpha" | "modifier" | "accent";

function keyKind(width: number, rowIndex: number, keyIndex: number): KeyKind {
  if (rowIndex === 0 && keyIndex === 0) return "accent";
  return width === 1 ? "alpha" : "modifier";
}

/**
 * Stylized top-down keyboard render, drawn as SVG so the project ships
 * without photographic assets. Replace with <Image> once real product
 * photography exists (see README → "Replacing the illustrations").
 */
export function KeyboardIllustration({
  layout,
  colorway,
  className,
  title,
}: KeyboardIllustrationProps) {
  const definition = keyboardLayouts[layout];
  const width = definition.width * UNIT + PADDING * 2;
  const height = definition.rows.length * UNIT + PADDING * 2;

  const palette: Record<KeyKind, string> = {
    alpha: colorway.keys,
    modifier: colorway.modifiers,
    accent: colorway.accent,
  };

  const caseSide = shade(colorway.case, -22);
  const caseEdge = shade(colorway.case, -10);

  return (
    <svg
      viewBox={`0 0 ${width} ${height + CASE_DEPTH}`}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* case thickness */}
      <rect
        x={0}
        y={CASE_DEPTH}
        width={width}
        height={height}
        rx={22}
        fill={caseSide}
      />
      {/* case top */}
      <rect
        x={0}
        y={0}
        width={width}
        height={height}
        rx={22}
        fill={colorway.case}
        stroke={caseEdge}
        strokeWidth={1.5}
      />
      {/* plate recess */}
      <rect
        x={PADDING - 8}
        y={PADDING - 8}
        width={width - (PADDING - 8) * 2}
        height={height - (PADDING - 8) * 2}
        rx={14}
        fill={shade(colorway.case, -8)}
      />

      {definition.rows.map((row, rowIndex) => {
        let cursor = 0;
        return row.map((units, keyIndex) => {
          const span = Math.abs(units);
          const x = PADDING + cursor * UNIT;
          cursor += span;
          if (units < 0) return null;

          const kind = keyKind(units, rowIndex, keyIndex);
          const base = palette[kind];
          const y = PADDING + rowIndex * UNIT;
          const keyWidth = units * UNIT - GAP;
          const legendOpacity = kind === "accent" ? 0.9 : 0.55;

          return (
            <g key={`${rowIndex}-${keyIndex}`}>
              <rect
                x={x + GAP / 2}
                y={y + GAP / 2 + 2}
                width={keyWidth}
                height={UNIT - GAP}
                rx={7}
                fill={shade(base, -16)}
              />
              <rect
                x={x + GAP / 2 + 2}
                y={y + GAP / 2}
                width={keyWidth - 4}
                height={UNIT - GAP - 6}
                rx={5}
                fill={base}
              />
              {units < 5 && (
                <rect
                  x={x + GAP / 2 + 8}
                  y={y + GAP / 2 + 7}
                  width={units === 1 ? 7 : 11}
                  height={2.6}
                  rx={1.3}
                  fill={kind === "accent" ? colorway.keys : colorway.legend}
                  opacity={legendOpacity}
                />
              )}
            </g>
          );
        });
      })}
    </svg>
  );
}
