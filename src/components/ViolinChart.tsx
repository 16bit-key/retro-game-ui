import { useId } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type ViolinItem = {
  /** Heading of the group. */
  label: ReactNode;
  /** Unique key. If omitted, the order. */
  key?: string;
  /** Samples (raw values). The shape of the distribution is derived from them by Gaussian kernel density estimation. */
  values: number[];
};

export type ViolinStats = {
  count: number;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
};

export type ViolinChartProps = {
  data: ViolinItem[];
  /** Drawing range [lower, upper]. If omitted, derived from the values of all groups. */
  domain?: [number, number];
  /** Number of divisions for computing density. Default 40. */
  resolution?: number;
  /** Smoothing width (in the same unit as the values). If omitted, decided automatically per group from its spread. */
  bandwidth?: number;
  /** Description per group (the group's name is read aloud separately from the heading). Default is a Japanese text listing the count and quartiles. */
  describe?: (item: ViolinItem, stats: ViolinStats) => string;
  /** Whether to show the numbers at both ends of the range on the left. Default true. */
  showAxis?: boolean;
  /** Display format of values (for screen readers and the axis). */
  formatValue?: (value: number) => string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

const defaultFormat = (v: number) => String(v);

function quantile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  const a = sorted[lo] ?? 0;
  const b = sorted[hi] ?? a;
  return a + (b - a) * (idx - lo);
}

function statsOf(sorted: number[]): ViolinStats {
  return {
    count: sorted.length,
    min: sorted[0] ?? 0,
    q1: quantile(sorted, 0.25),
    median: quantile(sorted, 0.5),
    q3: quantile(sorted, 0.75),
    max: sorted[sorted.length - 1] ?? 0,
  };
}

function autoBandwidth(sorted: number[]): number {
  const n = sorted.length;
  if (n < 2) return 1;
  const mean = sorted.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(sorted.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
  const iqr = quantile(sorted, 0.75) - quantile(sorted, 0.25);
  const spread = Math.min(sd, iqr / 1.34) || sd;
  // Rule of thumb (Silverman). Use 1 when the spread is 0.
  return spread > 0 ? 0.9 * spread * n ** -0.2 : 1;
}

/** Gaussian kernel density estimation. Returns the density at each grid point. */
function density(sorted: number[], points: number[], h: number): number[] {
  const n = sorted.length;
  if (n === 0 || !(h > 0)) return points.map(() => 0);
  return points.map((x) => sorted.reduce((s, v) => s + Math.exp(-0.5 * ((x - v) / h) ** 2), 0) / (n * h));
}

/** Violin chart. Draws each group's sample density vertically as a left-right symmetric shape, with the quartiles and median overlaid. */
export function ViolinChart({
  data,
  domain,
  resolution = 40,
  bandwidth,
  describe,
  showAxis = true,
  formatValue = defaultFormat,
  className,
  ...rest
}: ViolinChartProps) {
  const cleaned = data.map((d) => d.values.filter(Number.isFinite).sort((a, b) => a - b));
  const all = cleaned.flat();
  const lo = domain ? domain[0] : all.length ? Math.min(...all) : 0;
  const hi = domain ? domain[1] : all.length ? Math.max(...all) : 1;
  const span = hi - lo;
  const steps = Math.max(Math.floor(resolution), 2);
  // Vertical position (0 = top = upper bound, 100 = bottom = lower bound).
  const yOf = (v: number) => {
    if (!Number.isFinite(v) || !(span > 0)) return 100;
    return 100 - Math.min(Math.max(((v - lo) / span) * 100, 0), 100);
  };
  const points = Array.from({ length: steps + 1 }, (_, i) => lo + (span > 0 ? (span * i) / steps : 0));
  const densities = cleaned.map((s) => density(s, points, bandwidth ?? autoBandwidth(s)));
  const peak = Math.max(0, ...densities.flat());
  const text =
    describe ??
    ((_: ViolinItem, s: ViolinStats) =>
      s.count === 0
        ? 'データなし'
        : `${s.count} 件、最小 ${formatValue(s.min)}、第1四分位 ${formatValue(s.q1)}、中央値 ${formatValue(s.median)}、第3四分位 ${formatValue(s.q3)}、最大 ${formatValue(s.max)}`);
  const uid = useId();
  const classes = ['rgu-violin-chart', showAxis && 'rgu-violin-chart--axis', className].filter(Boolean).join(' ');

  return (
    <div {...rest} role="list" className={classes}>
      {showAxis && (
        <div className="rgu-violin-chart__axis" aria-hidden="true">
          <span>{formatValue(hi)}</span>
          <span>{formatValue(lo)}</span>
        </div>
      )}
      {data.map((d, i) => {
        const stats = statsOf(cleaned[i] ?? []);
        const dens = densities[i] ?? [];
        // Spread left and right from the center line 50 according to the density (the width scale is shared by all groups).
        const half = (k: number) => (peak > 0 ? ((dens[k] ?? 0) / peak) * 48 : 0);
        const right = points.map((p, k) => `${50 + half(k)},${yOf(p)}`);
        const left = points.map((p, k) => `${50 - half(k)},${yOf(p)}`).reverse();
        const labelId = `${uid}-label-${i}`;
        const descId = `${uid}-desc-${i}`;
        const shape = stats.count > 0 ? `M${[...right, ...left].join('L')}Z` : '';
        return (
          <div
            key={d.key ?? i}
            role="listitem"
            className="rgu-violin-chart__item"
            aria-labelledby={labelId}
            aria-describedby={descId}
          >
            <svg
              className="rgu-violin-chart__plot"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              focusable="false"
            >
              {shape && <path className="rgu-violin-chart__shape" d={shape} />}
              {stats.count > 0 && (
                <>
                  <line className="rgu-violin-chart__range" x1="50" x2="50" y1={yOf(stats.q1)} y2={yOf(stats.q3)} />
                  <line
                    className="rgu-violin-chart__median"
                    x1="42"
                    x2="58"
                    y1={yOf(stats.median)}
                    y2={yOf(stats.median)}
                  />
                </>
              )}
            </svg>
            <span id={labelId} className="rgu-violin-chart__label">
              {d.label}
            </span>
            <span id={descId} hidden>
              {text(d, stats)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
