import { useId } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type BulletChartProps = {
  /** Actual value. */
  value: number;
  /** Maximum value. Default 100. When 0 or less, the ratio is treated as 0 (aria-valuemax is also 0). */
  max?: number;
  /** Target value. The target line is drawn only when specified. */
  target?: number;
  /**
   * Upper bounds of the qualitative bands (ascending). e.g. [40, 70, 100] gives 3 bands: 0–40, 40–70, 70–100.
   * Up to 3 bands (the 4th and later are ignored). If the last upper bound falls short of max, the remainder gets the top band's color (the track background).
   * If omitted, the bands are not divided (only the top band's color).
   */
  ranges?: number[];
  /** When specified, shown to the left of the bar and also linked as the accessible name. */
  label?: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

const RANGE_LEVELS = 3;

/** Bullet graph (shows the actual value, target value, and qualitative bands in one bar). */
export function BulletChart({
  value,
  max = 100,
  target,
  ranges,
  label,
  className,
  ...rest
}: BulletChartProps) {
  const labelId = useId();
  const valid = Number.isFinite(max) && max > 0;
  const clamp = (n: number) => (valid && Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : 0);
  const pct = (n: number) => (valid ? (clamp(n) / max) * 100 : 0);
  const now = clamp(value);
  const hasLabel = label !== undefined && label !== null;
  const hasTarget = valid && target !== undefined && Number.isFinite(target);

  // Bands: clamp each upper bound to 0–max, and use the difference from the previous upper bound as the width.
  const segments: { level: number; width: number }[] = [];
  if (valid && ranges && ranges.length > 0) {
    let prev = 0;
    ranges.slice(0, RANGE_LEVELS).forEach((upper, i) => {
      const edge = Math.max(pct(upper), prev);
      if (edge > prev) segments.push({ level: i + 1, width: edge - prev });
      prev = edge;
    });
  }

  const classes = ['rgu-bullet', className].filter(Boolean).join(' ');
  return (
    <div
      {...rest}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={valid ? max : 0}
      aria-valuenow={now}
      aria-labelledby={hasLabel ? labelId : undefined}
      className={classes}
    >
      {hasLabel && (
        <span id={labelId} className="rgu-bullet__label">
          {label}
        </span>
      )}
      <div className="rgu-bullet__track">
        {segments.map((s) => (
          <div
            key={s.level}
            className={`rgu-bullet__range rgu-bullet__range--${s.level}`}
            style={{ width: `${s.width}%` }}
          />
        ))}
        <div className="rgu-bullet__bar" style={{ width: `${pct(now)}%` }} />
        {hasTarget && <div className="rgu-bullet__target" style={{ left: `${pct(target)}%` }} />}
      </div>
    </div>
  );
}
