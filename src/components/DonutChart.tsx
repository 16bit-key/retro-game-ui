import { useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type DonutDatum = { label: ReactNode; value: number };

export type DonutChartProps = {
  data: DonutDatum[];
  /** Thickness of the ring (length relative to a viewBox of 100). Default 18. */
  thickness?: number;
  /** Shows the legend (item name, value, ratio). Default true. */
  legend?: boolean;
  /** Content placed at the center of the ring (total, etc.). */
  children?: ReactNode;
  /** Index of the segment to emphasize. null means no emphasis. Controlled mode when set. */
  activeIndex?: number | null;
  /** Initial emphasis in uncontrolled mode. */
  defaultActiveIndex?: number | null;
  /** Called when the emphasis changes (legend interaction). Acting on the same item again gives null. */
  onActiveIndexChange?: (index: number | null) => void;
  /** Disables legend interaction. */
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/**
 * Number of colors in the segment palette (--rgu-donut-segment-1 to 6 are repeated in order).
 * @internal
 */
export const DONUT_PALETTE_SIZE = 6;

/** Gap left at segment boundaries (length relative to a full circumference of 100). */
const GAP = 0.8;

const clamp = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

/** Donut chart. Represents each item's value as an arc proportional to the whole, and emphasizes a segment through legend interaction. */
export function DonutChart({
  data,
  thickness = 18,
  legend = true,
  children,
  activeIndex,
  defaultActiveIndex = null,
  onActiveIndexChange,
  disabled = false,
  className,
  ...rest
}: DonutChartProps) {
  const [inner, setInner] = useState<number | null>(defaultActiveIndex);
  const active = activeIndex !== undefined ? activeIndex : inner;
  const classes = ['rgu-donut', disabled && 'rgu-donut--disabled', className].filter(Boolean).join(' ');

  const values = data.map((d) => clamp(d.value));
  const total = values.reduce((a, b) => a + b, 0);
  const radius = 50 - thickness / 2;
  const visible = values.filter((v) => v > 0).length;

  const toggle = (index: number) => {
    if (disabled) return;
    const next = active === index ? null : index;
    if (activeIndex === undefined) setInner(next);
    onActiveIndexChange?.(next);
  };

  let offset = 0;
  const arcs = values.map((v, i) => {
    const share = total > 0 ? (v / total) * 100 : 0;
    const start = offset;
    offset += share;
    if (share <= 0) return null;
    const dash = visible > 1 ? Math.max(share - GAP, 0.01) : share;
    const dimmed = active !== null && active !== undefined && active !== i;
    return (
      <circle
        key={i}
        className={[
          'rgu-donut__segment',
          `rgu-donut__segment--${(i % DONUT_PALETTE_SIZE) + 1}`,
          active === i && 'rgu-donut__segment--active',
          dimmed && 'rgu-donut__segment--dimmed',
        ]
          .filter(Boolean)
          .join(' ')}
        cx={50}
        cy={50}
        r={radius}
        fill="none"
        strokeWidth={thickness}
        pathLength={100}
        strokeDasharray={`${dash} ${100 - dash}`}
        strokeDashoffset={-start}
        data-testid="donut-segment"
      />
    );
  });

  return (
    <div {...rest} role="group" className={classes}>
      <div className="rgu-donut__figure">
        <svg className="rgu-donut__svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          <circle className="rgu-donut__track" cx={50} cy={50} r={radius} fill="none" strokeWidth={thickness} />
          <g transform="rotate(-90 50 50)">{arcs}</g>
        </svg>
        {children !== undefined && children !== null && <div className="rgu-donut__center">{children}</div>}
      </div>
      {legend && (
        <ul className="rgu-donut__legend">
          {data.map((d, i) => {
            const percent = total > 0 ? Math.round((values[i]! / total) * 100) : 0;
            return (
              <li key={i} className="rgu-donut__legend-item">
                <button
                  type="button"
                  className="rgu-donut__legend-button"
                  aria-pressed={active === i}
                  disabled={disabled}
                  onClick={() => toggle(i)}
                >
                  <span
                    className={`rgu-donut__swatch rgu-donut__swatch--${(i % DONUT_PALETTE_SIZE) + 1}`}
                    aria-hidden="true"
                  />
                  <span className="rgu-donut__legend-label">{d.label}</span>
                  <span className="rgu-donut__legend-value">
                    {values[i]}（{percent}%）
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
