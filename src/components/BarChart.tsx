import type { HTMLAttributes } from 'react';

export interface BarChartDatum {
  /** Name of the item (used for the axis heading and for screen readers). */
  label: string;
  /** Value from the baseline (0). Negative values extend to the opposite side of the baseline (bidirectional bars). */
  value?: number;
  /** Range (from to to). When given, it takes precedence over value and draws a floating bar. */
  range?: [number, number];
}

export interface BarChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'role'> {
  data: BarChartDatum[];
  /** Direction the bars extend. vertical is a column chart, horizontal is a bar chart. */
  orientation?: 'vertical' | 'horizontal';
  /** Show the value as text next to the bar. */
  showValues?: boolean;
  /** Lower bound of values. By default, the smaller of 0 and the data minimum. */
  min?: number;
  /** Upper bound of values. By default, the larger of 0 and the data maximum. */
  max?: number;
}

/** Computes the drawing range [start, end] from an item. null if not finite. */
function extent(d: BarChartDatum): [number, number] | null {
  if (d.range) {
    const [a, b] = d.range;
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    return a <= b ? [a, b] : [b, a];
  }
  if (d.value === undefined || !Number.isFinite(d.value)) return null;
  return d.value < 0 ? [d.value, 0] : [0, d.value];
}

const describeDatum = (d: BarChartDatum) =>
  d.range ? `${d.label}: ${d.range[0]}〜${d.range[1]}` : `${d.label}: ${d.value ?? '-'}`;

/** Bar chart. Supports both vertical and horizontal orientations, bidirectional bars across the baseline, and range bars. */
export function BarChart({
  data,
  orientation = 'vertical',
  showValues = false,
  min,
  max,
  className,
  ...rest
}: BarChartProps) {
  const extents = data.map(extent);
  const all = extents.flatMap((e) => (e ? e : []));
  const lo = min ?? Math.min(0, ...all);
  const hi = max ?? Math.max(0, ...all);
  const span = hi - lo;
  const pct = (v: number) => (span > 0 ? Math.min(100, Math.max(0, ((v - lo) / span) * 100)) : 0);
  const vertical = orientation === 'vertical';
  const classes = ['rgu-bar-chart', `rgu-bar-chart--${orientation}`, className].filter(Boolean).join(' ');
  const zero = `${pct(0)}%`;

  return (
    <div {...rest} className={classes} role="list">
      {data.map((d, i) => {
        const e = extents[i];
        const start = e ? pct(e[0]) : 0;
        const size = e ? pct(e[1]) - start : 0;
        const negative = !d.range && (d.value ?? 0) < 0;
        const barStyle = vertical
          ? { bottom: `${start}%`, height: `${size}%` }
          : { left: `${start}%`, width: `${size}%` };
        const text = d.range ? `${d.range[0]}〜${d.range[1]}` : d.value === undefined ? '' : String(d.value);
        const barClass = [
          'rgu-bar-chart__bar',
          negative && 'rgu-bar-chart__bar--negative',
          d.range && 'rgu-bar-chart__bar--range',
        ]
          .filter(Boolean)
          .join(' ');
        return (
          <div key={`${i}-${d.label}`} className="rgu-bar-chart__item" role="listitem" aria-label={describeDatum(d)}>
            <div className="rgu-bar-chart__track" aria-hidden="true">
              <span className="rgu-bar-chart__baseline" style={vertical ? { bottom: zero } : { left: zero }} />
              {e && (
                <span className={barClass} style={barStyle}>
                  {showValues && <span className="rgu-bar-chart__value">{text}</span>}
                </span>
              )}
            </div>
            <span className="rgu-bar-chart__label" aria-hidden="true">
              {d.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
