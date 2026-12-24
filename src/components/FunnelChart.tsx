import type { HTMLAttributes, ReactNode } from 'react';

export type FunnelTone = 'default' | 'success' | 'warning' | 'danger';

export interface FunnelItem {
  key?: string;
  /** Name of the stage. */
  label: ReactNode;
  /** Numeric value of the stage. Non-finite and negative values are treated as 0. */
  value: number;
  /** Color of the stage. */
  tone?: FunnelTone;
}

export interface FunnelChartProps extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  /** Arrange from the top stage in order. */
  items: FunnelItem[];
  /** Attach to each stage its ratio with the first stage as 100%. */
  showRate?: boolean;
  /** Taper each stage toward the width of the next stage to make a trapezoid. */
  taper?: boolean;
  /** Customize how numbers are displayed. */
  formatValue?: (value: number) => ReactNode;
}

const safe = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);
const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;

/** Draws per-stage numbers as a funnel diagram, comparing them by width. */
export function FunnelChart({
  items,
  showRate = false,
  taper = false,
  formatValue = (v) => v,
  className,
  ...rest
}: FunnelChartProps) {
  const max = Math.max(0, ...items.map((i) => safe(i.value)));
  const first = items.length > 0 ? safe(items[0]!.value) : 0;
  const ratio = (v: number) => (max === 0 ? 0 : safe(v) / max);
  const classes = ['rgu-funnel-chart', className].filter(Boolean).join(' ');

  return (
    <ol {...rest} className={classes} data-taper={taper ? '' : undefined}>
      {items.map((item, i) => {
        const width = ratio(item.value);
        const next = i + 1 < items.length ? ratio(items[i + 1]!.value) : width;
        // Trapezoid: match the bottom edge width to the next stage (the last stage keeps the same width) and clip, centered
        const inset = width === 0 ? 0 : ((1 - Math.min(next, width) / width) / 2) * 100;
        const clip = taper ? `polygon(0 0, 100% 0, ${100 - inset}% 100%, ${inset}% 100%)` : undefined;
        return (
          <li key={item.key ?? i} className="rgu-funnel-chart__item" data-tone={item.tone ?? 'default'}>
            <span className="rgu-funnel-chart__label">{item.label}</span>
            <span className="rgu-funnel-chart__track" aria-hidden="true">
              <span className="rgu-funnel-chart__bar" style={{ width: pct(width), clipPath: clip }} />
            </span>
            <span className="rgu-funnel-chart__value">
              {formatValue(safe(item.value))}
              {showRate && (
                <span className="rgu-funnel-chart__rate">
                  {' '}
                  ({first === 0 ? '0%' : pct(safe(item.value) / first)})
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
