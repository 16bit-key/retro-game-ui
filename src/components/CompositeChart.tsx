import { useId, useState } from 'react';
import type { HTMLAttributes } from 'react';
import { CHART_TONES, niceTicks } from './Chart';
import type { ChartTone } from './Chart';

export type CompositeChartSeriesType = 'bar' | 'line' | 'area';

export type CompositeChartSeries = {
  /** Identifier of the series (used for legend toggling and color assignment). */
  key: string;
  /** Name used for the legend and screen readers. */
  name: string;
  /** How to draw it. Default 'bar'. */
  type?: CompositeChartSeriesType;
  /** The vertical axis to refer to. Default 'left'. If any series uses 'right', the right axis appears. */
  axis?: 'left' | 'right';
  /** Values in category order. null is a missing value (not drawn). */
  data: ReadonlyArray<number | null>;
  /** Color tone of the series (shared with Chart's ChartTone). If omitted, cycles accent → success → warning → danger → muted in series order. */
  tone?: ChartTone;
};

export type CompositeChartProps = {
  /** Category names on the horizontal axis. */
  categories: readonly string[];
  series: readonly CompositeChartSeries[];
  /** Accessible name of the whole figure (required). */
  'aria-label': string;
  /** Width of the drawing area (coordinate-system units). The actual display shrinks to the parent's width. Default 480. */
  width?: number;
  /** Height of the drawing area (coordinate-system units). Default 240. */
  height?: number;
  /** Whether to show the legend. Default true. */
  legend?: boolean;
  /** Keys of the series to hide (controlled). */
  hiddenKeys?: readonly string[];
  /** Initial keys of the series to hide (uncontrolled). */
  defaultHiddenKeys?: readonly string[];
  onHiddenKeysChange?: (keys: string[]) => void;
  /** Disables legend toggling. */
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'aria-label'>;

const MARGIN = { top: 8, bottom: 24, side: 44 };
const TICK_COUNT = 4;

const fmt = (v: number) => String(Number(v.toPrecision(6)));

const toneOf = (s: CompositeChartSeries, index: number): ChartTone =>
  s.tone ?? CHART_TONES[index % CHART_TONES.length]!;

type Scale = { ticks: number[]; y: (v: number) => number };

/**
 * Ticks of the vertical axis. The range always includes 0 for the bar baseline, and the step uses Chart's niceTicks.
 * @internal
 */
export function compositeTicks(values: readonly number[]): number[] {
  const finite = values.filter((v) => Number.isFinite(v));
  const lo = Math.min(finite.length ? Math.min(...finite) : 0, 0);
  const hi = Math.max(finite.length ? Math.max(...finite) : 1, 0);
  // When all values are 0, use a 0–1 axis (same as no data; passing them to niceTicks would spread the axis to the negative side around 0)
  return niceTicks(lo, hi === lo ? lo + 1 : hi, TICK_COUNT);
}

function makeScale(values: number[], top: number, bottom: number): Scale {
  const ticks = compositeTicks(values);
  const lo = ticks[0]!;
  const hi = ticks[ticks.length - 1]!;
  const span = hi - lo || 1;
  return { ticks, y: (v) => bottom - ((v - lo) / span) * (bottom - top) };
}

/** A composite chart that overlays bars, lines, and areas in one figure and can use two vertical axes, left and right. */
export function CompositeChart({
  categories,
  series,
  width = 480,
  height = 240,
  legend = true,
  hiddenKeys,
  defaultHiddenKeys,
  onHiddenKeysChange,
  disabled = false,
  className,
  'aria-label': ariaLabel,
  ...rest
}: CompositeChartProps) {
  const uid = useId();
  const [inner, setInner] = useState<string[]>(() => [...(defaultHiddenKeys ?? [])]);
  const controlled = hiddenKeys !== undefined;
  const hidden = controlled ? hiddenKeys : inner;

  const toggle = (key: string) => {
    if (disabled) return;
    const next = hidden.includes(key) ? hidden.filter((k) => k !== key) : [...hidden, key];
    if (!controlled) setInner(next);
    onHiddenKeysChange?.(next);
  };

  const visible = series
    .map((s, index) => ({ s, index }))
    .filter(({ s }) => !hidden.includes(s.key));
  const usesRight = visible.some(({ s }) => s.axis === 'right');
  const left = MARGIN.side;
  const right = width - (usesRight ? MARGIN.side : 4);
  const top = MARGIN.top;
  const bottom = height - MARGIN.bottom;

  const valuesOf = (axis: 'left' | 'right') =>
    visible
      .filter(({ s }) => (s.axis ?? 'left') === axis)
      .flatMap(({ s }) => s.data.filter((v): v is number => typeof v === 'number'));
  const leftScale = makeScale(valuesOf('left'), top, bottom);
  const rightScale = makeScale(valuesOf('right'), top, bottom);
  const scaleOf = (s: CompositeChartSeries) => ((s.axis ?? 'left') === 'right' ? rightScale : leftScale);

  const count = Math.max(categories.length, 1);
  const band = (right - left) / count;
  const cx = (i: number) => left + band * (i + 0.5);

  const bars = visible.filter(({ s }) => (s.type ?? 'bar') === 'bar');
  const groupWidth = band * 0.7;
  const barWidth = bars.length ? groupWidth / bars.length : 0;

  const classes = ['rgu-composite-chart', className].filter(Boolean).join(' ');
  const desc = visible.map(({ s }) => s.name).join('、');

  const pathFor = (s: CompositeChartSeries, close: boolean) => {
    const sc = scaleOf(s);
    const base = sc.y(0);
    const parts: string[] = [];
    let run: Array<[number, number]> = [];
    const flush = () => {
      if (run.length) {
        const line = run.map(([x, y], k) => `${k === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
        parts.push(
          close ? `${line} L${run[run.length - 1]![0]} ${base} L${run[0]![0]} ${base} Z` : line,
        );
      }
      run = [];
    };
    categories.forEach((_, i) => {
      const v = s.data[i];
      if (typeof v === 'number' && Number.isFinite(v)) run.push([cx(i), sc.y(v)]);
      else flush();
    });
    flush();
    return parts.join(' ');
  };

  return (
    <div {...rest} className={classes}>
      <svg
        className="rgu-composite-chart__svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        aria-describedby={`${uid}-desc`}
      >
        <desc id={`${uid}-desc`}>{desc}</desc>
        {leftScale.ticks.map((t) => (
          <g key={`l${t}`} className="rgu-composite-chart__tick">
            <line className="rgu-composite-chart__grid" x1={left} x2={right} y1={leftScale.y(t)} y2={leftScale.y(t)} />
            <text className="rgu-composite-chart__label" x={left - 4} y={leftScale.y(t)} textAnchor="end" dominantBaseline="middle">
              {fmt(t)}
            </text>
          </g>
        ))}
        {usesRight &&
          rightScale.ticks.map((t) => (
            <text
              key={`r${t}`}
              className="rgu-composite-chart__label"
              x={right + 4}
              y={rightScale.y(t)}
              textAnchor="start"
              dominantBaseline="middle"
            >
              {fmt(t)}
            </text>
          ))}
        <line className="rgu-composite-chart__axis" x1={left} x2={right} y1={bottom} y2={bottom} />
        <line className="rgu-composite-chart__axis" x1={left} x2={left} y1={top} y2={bottom} />
        {categories.map((c, i) => (
          <text key={`c${i}`} className="rgu-composite-chart__label" x={cx(i)} y={bottom + 4} textAnchor="middle" dominantBaseline="hanging">
            {c}
          </text>
        ))}

        {visible
          .filter(({ s }) => s.type === 'area')
          .map(({ s, index }) => (
            <path
              key={s.key}
              className={`rgu-composite-chart__area rgu-composite-chart__s--${toneOf(s, index)}`}
              d={pathFor(s, true)}
              data-series-area={s.key}
            />
          ))}
        {bars.map(({ s, index }, bi) => {
          const sc = scaleOf(s);
          return (
            <g key={s.key} data-series={s.key} className={`rgu-composite-chart__bars rgu-composite-chart__s--${toneOf(s, index)}`}>
              {categories.map((c, i) => {
                const v = s.data[i];
                if (typeof v !== 'number' || !Number.isFinite(v)) return null;
                const y1 = sc.y(v);
                const y0 = sc.y(0);
                return (
                  <rect
                    key={i}
                    className="rgu-composite-chart__bar"
                    x={cx(i) - groupWidth / 2 + barWidth * bi}
                    y={Math.min(y0, y1)}
                    width={barWidth}
                    height={Math.abs(y0 - y1)}
                  >
                    <title>{`${s.name} ${c}: ${fmt(v)}`}</title>
                  </rect>
                );
              })}
            </g>
          );
        })}
        {visible
          .filter(({ s }) => s.type === 'line' || s.type === 'area')
          .map(({ s, index }) => {
            const sc = scaleOf(s);
            const tone = `rgu-composite-chart__s--${toneOf(s, index)}`;
            return (
              <g key={s.key} data-series={s.key} className={tone}>
                <path className="rgu-composite-chart__line" d={pathFor(s, false)} />
                {categories.map((c, i) => {
                  const v = s.data[i];
                  if (typeof v !== 'number' || !Number.isFinite(v)) return null;
                  return (
                    <rect
                      key={i}
                      className="rgu-composite-chart__point"
                      x={cx(i) - 3}
                      y={sc.y(v) - 3}
                      width={6}
                      height={6}
                    >
                      <title>{`${s.name} ${c}: ${fmt(v)}`}</title>
                    </rect>
                  );
                })}
              </g>
            );
          })}
      </svg>
      {legend && (
        <ul className="rgu-composite-chart__legend" aria-label="系列">
          {series.map((s, index) => {
            const off = hidden.includes(s.key);
            return (
              <li key={s.key}>
                <button
                  type="button"
                  className={`rgu-composite-chart__legend-item rgu-composite-chart__s--${toneOf(s, index)}`}
                  aria-pressed={!off}
                  disabled={disabled}
                  onClick={() => toggle(s.key)}
                >
                  <span className="rgu-composite-chart__swatch" aria-hidden="true" />
                  {s.name}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
