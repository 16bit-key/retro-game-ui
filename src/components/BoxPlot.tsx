import { useId } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type BoxPlotItem = {
  /** Row heading. For strings and numbers it is prepended to the default readout text. Anything else (ReactNode) is included in the name via aria-labelledby. */
  label: ReactNode;
  /** Unique key. Falls back to the order. */
  key?: string;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  /** Outliers (drawn as dots beyond the whiskers). */
  outliers?: number[];
};

export type BoxPlotProps = {
  data: BoxPlotItem[];
  /** Drawing range [lower, upper]. By default, derived from data (including outliers). If passed in reverse order, it is sorted ascending. */
  domain?: [number, number];
  /** Per-row readout text. Default is "heading: five-number summary". When replacing it, include the heading in the text. */
  describe?: (item: BoxPlotItem) => string;
  /** Whether to show the numbers at both ends of the range below. Default true. */
  showAxis?: boolean;
  /** Display format of values (readout and axis). */
  formatValue?: (value: number) => string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

const defaultFormat = (v: number) => String(v);

/** Box plot. For each row, draws horizontally the min-to-max whiskers, the quartile box, the median line, and outliers. */
export function BoxPlot({
  data,
  domain,
  describe,
  showAxis = true,
  formatValue = defaultFormat,
  className,
  ...rest
}: BoxPlotProps) {
  const values = data
    .flatMap((d) => [d.min, d.q1, d.median, d.q3, d.max, ...(d.outliers ?? [])])
    .filter(Number.isFinite);
  const lo = domain ? Math.min(domain[0], domain[1]) : values.length ? Math.min(...values) : 0;
  const hi = domain ? Math.max(domain[0], domain[1]) : values.length ? Math.max(...values) : 1;
  const span = hi - lo;
  const pos = (v: number) => {
    if (!Number.isFinite(v) || !(span > 0)) return 0;
    return Math.min(Math.max(((v - lo) / span) * 100, 0), 100);
  };
  const baseId = useId();
  const summary = (d: BoxPlotItem) => {
    const f = formatValue;
    const base = `最小 ${f(d.min)}、第1四分位 ${f(d.q1)}、中央値 ${f(d.median)}、第3四分位 ${f(d.q3)}、最大 ${f(d.max)}`;
    return d.outliers && d.outliers.length > 0 ? `${base}、外れ値 ${d.outliers.map(f).join('、')}` : base;
  };
  const isText = (l: ReactNode): l is string | number => typeof l === 'string' || typeof l === 'number';
  const nameOf = (d: BoxPlotItem) => {
    if (describe) return describe(d);
    return isText(d.label) && d.label !== '' ? `${d.label}：${summary(d)}` : summary(d);
  };
  const classes = ['rgu-box-plot', className].filter(Boolean).join(' ');
  return (
    <div {...rest} role="list" className={classes}>
      {data.map((d, i) => {
        const rowId = `${baseId}-r${i}`;
        const labelId = `${rowId}-l`;
        const byRef = !describe && !isText(d.label);
        const left = (v: number) => `${pos(v)}%`;
        const whiskerFrom = pos(d.min);
        const boxFrom = pos(d.q1);
        return (
          <div
            key={d.key ?? i}
            id={rowId}
            role="listitem"
            className="rgu-box-plot__row"
            aria-label={byRef ? summary(d) : nameOf(d)}
            aria-labelledby={byRef ? `${labelId} ${rowId}` : undefined}
          >
            <span id={labelId} className="rgu-box-plot__label">
              {d.label}
            </span>
            <div className="rgu-box-plot__plot" aria-hidden="true">
              <div
                className="rgu-box-plot__whisker"
                style={{ left: `${whiskerFrom}%`, width: `${Math.max(pos(d.max) - whiskerFrom, 0)}%` }}
              />
              <div className="rgu-box-plot__cap" style={{ left: left(d.min) }} />
              <div className="rgu-box-plot__cap" style={{ left: left(d.max) }} />
              <div
                className="rgu-box-plot__box"
                style={{ left: `${boxFrom}%`, width: `${Math.max(pos(d.q3) - boxFrom, 0)}%` }}
              />
              <div className="rgu-box-plot__median" style={{ left: left(d.median) }} />
              {(d.outliers ?? []).map((o, j) => (
                <div key={j} className="rgu-box-plot__outlier" style={{ left: left(o) }} />
              ))}
            </div>
          </div>
        );
      })}
      {showAxis && (
        <div className="rgu-box-plot__axis" aria-hidden="true">
          <span>{formatValue(lo)}</span>
          <span>{formatValue(hi)}</span>
        </div>
      )}
    </div>
  );
}
