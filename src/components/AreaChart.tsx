import { useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, PointerEvent } from 'react';

export type AreaChartSeries = {
  /** Series name (used for the legend and screen readers). */
  name: string;
  /** Value per item, in the same order as labels. Non-numeric and negative values are treated as 0. */
  data: number[];
};

export type AreaChartCurve = 'linear' | 'step';

export type AreaChartProps = {
  /** Item names on the horizontal axis. */
  labels: string[];
  series: AreaChartSeries[];
  /** When true, stacks the series. Default false (overlaid). */
  stacked?: boolean;
  /** Shape of the line. 'step' is stair-stepped (pixel-art style). Default 'linear'. */
  curve?: AreaChartCurve;
  /** Height of the drawing area (px). If unspecified, it is determined from the theme's spacing token. */
  height?: number;
  /** Whether to show the legend. Default true. */
  showLegend?: boolean;
  /** Whether to show grid lines and vertical-axis ticks. Default true. */
  showGrid?: boolean;
  /** Display format of values. Used for ticks and the value readout. */
  formatValue?: (value: number) => string;
  /** Position of the focused item (controlled). null means no focus. */
  activeIndex?: number | null;
  defaultActiveIndex?: number | null;
  onActiveIndexChange?: (index: number | null) => void;
  /** When true, ignores focus interaction (pointer and keys). */
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

const WIDTH = 100;
const HEIGHT = 100;
const GRID_LINES = 4;
const SERIES_STYLES = 4;

const toNumber = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0);

/** Rounds up to a round upper bound of 1, 2, or 5 × 10^k. */
function niceCeil(max: number): number {
  if (!(max > 0)) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(max)));
  const f = max / pow;
  const step = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return step * pow;
}

type Point = [number, number];

/** Vertices of the polyline. For step, each segment goes horizontally from its start, then moves vertically. */
function polyline(xs: number[], ys: number[], curve: AreaChartCurve): Point[] {
  const pts: Point[] = [];
  xs.forEach((x, i) => {
    if (curve === 'step' && i > 0) pts.push([x, ys[i - 1]!]);
    pts.push([x, ys[i]!]);
  });
  return pts;
}

const fmt = (n: number) => Number(n.toFixed(3)).toString();
const toLine = (pts: Point[]) => pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${fmt(x)} ${fmt(y)}`).join(' ');

/** Area chart. Focus an item with the pointer or arrow keys to read out its values. */
export function AreaChart({
  labels,
  series,
  stacked = false,
  curve = 'linear',
  height,
  showLegend = true,
  showGrid = true,
  formatValue = String,
  activeIndex,
  defaultActiveIndex = null,
  onActiveIndexChange,
  disabled = false,
  className,
  style,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerLeave,
  ...rest
}: AreaChartProps) {
  const count = labels.length;
  const [inner, setInner] = useState<number | null>(defaultActiveIndex);
  const controlled = activeIndex !== undefined;
  const rawActive = controlled ? activeIndex : inner;
  const active = !disabled && rawActive !== null && rawActive >= 0 && rawActive < count ? rawActive : null;

  const setActive = (next: number | null) => {
    if (next === active) return;
    if (!controlled) setInner(next);
    onActiveIndexChange?.(next);
  };

  // Normalize values (align the length with labels)
  const values = series.map((s) => labels.map((_, i) => toNumber(s.data[i])));
  // When stacked, the bottom edge = the total up to the previous series, the top edge = bottom edge + value
  const lower: number[][] = [];
  const upper: number[][] = [];
  values.forEach((v, si) => {
    lower.push(v.map((_, i) => (stacked && si > 0 ? upper[si - 1]![i]! : 0)));
    upper.push(v.map((x, i) => lower[si]![i]! + x));
  });
  const top = Math.max(0, ...upper.flat());
  const yMax = niceCeil(top);

  const xAt = (i: number) => (count > 1 ? (i / (count - 1)) * WIDTH : WIDTH / 2);
  const yAt = (v: number) => HEIGHT - (v / yMax) * HEIGHT;
  const xs = labels.map((_, i) => xAt(i));

  const paths = series.map((_, si) => {
    const topPts = polyline(xs, upper[si]!.map(yAt), curve);
    const basePts = polyline(xs, lower[si]!.map(yAt), curve);
    const area = `${toLine(topPts)} ${basePts
      .slice()
      .reverse()
      .map(([x, y]) => `L${fmt(x)} ${fmt(y)}`)
      .join(' ')} Z`;
    return { line: toLine(topPts), area };
  });

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || disabled || count === 0) return;
    let next: number | null | undefined;
    if (e.key === 'ArrowRight') next = active === null ? 0 : Math.min(active + 1, count - 1);
    else if (e.key === 'ArrowLeft') next = active === null ? count - 1 : Math.max(active - 1, 0);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = count - 1;
    else if (e.key === 'Escape') next = null;
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
  };

  // Handle mouse, pen, and touch together with Pointer Events
  const activateAt = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || count === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    setActive(count > 1 ? Math.round(ratio * (count - 1)) : 0);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(e);
    activateAt(e);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    activateAt(e);
  };

  // On touch, pointerleave arrives when the finger lifts, so keep the readout (touching another item moves it, and Escape clears it)
  const handlePointerLeave = (e: PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e);
    if (!disabled && e.pointerType !== 'touch') setActive(null);
  };

  const classes = [
    'rgu-area-chart',
    stacked ? 'rgu-area-chart--stacked' : null,
    disabled ? 'rgu-area-chart--disabled' : null,
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const plotStyle = height !== undefined ? { height } : undefined;
  const ticks = Array.from({ length: GRID_LINES + 1 }, (_, i) => i);

  return (
    <div {...rest} className={classes} style={style}>
      <div className="rgu-area-chart__body">
        {showGrid && (
          <div className="rgu-area-chart__yaxis" aria-hidden="true" style={plotStyle}>
            {ticks
              .slice()
              .reverse()
              .map((t) => (
                <span key={t}>{formatValue((yMax / GRID_LINES) * t)}</span>
              ))}
          </div>
        )}
        <div
          className="rgu-area-chart__plot"
          style={plotStyle}
          role="group"
          aria-roledescription="面グラフ"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? undefined : 0}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <svg
            className="rgu-area-chart__svg"
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            {showGrid &&
              ticks.map((t) => (
                <line
                  key={t}
                  className="rgu-area-chart__grid"
                  x1={0}
                  x2={WIDTH}
                  y1={(HEIGHT / GRID_LINES) * t}
                  y2={(HEIGHT / GRID_LINES) * t}
                />
              ))}
            {paths.map((p, si) => (
              <g key={si} className={`rgu-area-chart__series rgu-area-chart__series--${(si % SERIES_STYLES) + 1}`}>
                <path className="rgu-area-chart__area" d={p.area} />
                <path className="rgu-area-chart__line" d={p.line} />
              </g>
            ))}
            {active !== null && (
              <line className="rgu-area-chart__guide" x1={xAt(active)} x2={xAt(active)} y1={0} y2={HEIGHT} />
            )}
          </svg>
        </div>
      </div>
      <div className="rgu-area-chart__xaxis" aria-hidden="true">
        {labels.map((l, i) => (
          <span key={i} className={i === active ? 'rgu-area-chart__xlabel rgu-area-chart__xlabel--active' : 'rgu-area-chart__xlabel'}>
            {l}
          </span>
        ))}
      </div>
      {showLegend && (
        <ul className="rgu-area-chart__legend">
          {series.map((s, si) => (
            <li key={si} className="rgu-area-chart__legend-item">
              <svg
                className={`rgu-area-chart__swatch rgu-area-chart__series--${(si % SERIES_STYLES) + 1}`}
                aria-hidden="true"
                focusable="false"
              >
                <rect className="rgu-area-chart__swatch-fill" x="0" y="50%" width="100%" height="50%" />
                <line className="rgu-area-chart__swatch-line" x1="0" x2="100%" y1="50%" y2="50%" />
              </svg>
              {s.name}
            </li>
          ))}
        </ul>
      )}
      <div className="rgu-area-chart__readout" aria-live="polite">
        {active !== null && (
          <>
            <span className="rgu-area-chart__readout-label">{labels[active]}</span>
            {series.map((s, si) => (
              <span key={si} className="rgu-area-chart__readout-item">
                {s.name}: {formatValue(values[si]![active]!)}
              </span>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
