import type { HTMLAttributes, ReactNode } from 'react';

export type WaterfallItem = {
  /** Identifier of the item. Uses the index in the order if omitted. */
  key?: string;
  label: ReactNode;
  /** Change amount (positive is an increase, negative a decrease). Ignored for items where `total` is true. */
  value?: number;
  /** If true, draws the running total so far as a total bar (the running total itself does not change). */
  total?: boolean;
};

export type WaterfallChartProps = {
  items: WaterfallItem[];
  /** Builds the display string for a value. The second argument says whether it is a change (false) or a total (true). By default, changes get a sign. */
  formatValue?: (value: number, total: boolean) => ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

type Step = {
  key: string;
  label: ReactNode;
  total: boolean;
  /** Bottom and top of the bar (sorted by value magnitude) */
  low: number;
  high: number;
  /** Value to display (the change amount, or the running total) */
  shown: number;
  /** Running total at the end of this item */
  end: number;
};

const defaultFormat = (value: number, total: boolean): ReactNode =>
  total || value <= 0 ? String(value) : `+${value}`;

const num = (v: number | undefined): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

/** Chart that shows the accumulation of changes with bars (waterfall). */
export function WaterfallChart({ items, formatValue = defaultFormat, className, ...rest }: WaterfallChartProps) {
  let running = 0;
  const steps: Step[] = items.map((item, i) => {
    const total = item.total === true;
    const start = total ? 0 : running;
    const end = total ? running : running + num(item.value);
    running = end;
    return {
      key: item.key ?? String(i),
      label: item.label,
      total,
      low: Math.min(start, end),
      high: Math.max(start, end),
      shown: total ? end : num(item.value),
      end,
    };
  });

  const min = Math.min(0, ...steps.map((s) => s.low));
  const max = Math.max(0, ...steps.map((s) => s.high));
  const range = max - min > 0 ? max - min : 1;
  const pct = (v: number) => `${((v - min) / range) * 100}%`;

  const classes = ['rgu-waterfall', className].filter(Boolean).join(' ');
  return (
    <div {...rest} role="list" className={classes}>
      {steps.map((s, i) => {
        const tone = s.total ? 'total' : s.shown < 0 ? 'decrease' : 'increase';
        return (
          <div key={s.key} role="listitem" className="rgu-waterfall__item">
            <div className="rgu-waterfall__plot" aria-hidden="true">
              <div className="rgu-waterfall__axis" style={{ bottom: pct(0) }} />
              <div
                className={`rgu-waterfall__bar rgu-waterfall__bar--${tone}`}
                style={{ bottom: pct(s.low), height: `${((s.high - s.low) / range) * 100}%` }}
              />
              {i < steps.length - 1 && <div className="rgu-waterfall__connector" style={{ bottom: pct(s.end) }} />}
            </div>
            <span className="rgu-waterfall__label">{s.label}</span>
            <span className="rgu-waterfall__value">{formatValue(s.shown, s.total)}</span>
          </div>
        );
      })}
    </div>
  );
}
