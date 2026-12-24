import { useId, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, PointerEvent, ReactNode } from 'react';

export type ChartTone = 'accent' | 'success' | 'warning' | 'danger' | 'muted';

export type ChartSeries = {
  /** Name used for the legend and screen readers. */
  name: string;
  /** Value per category. null is a missing value (the line breaks). */
  data: ReadonlyArray<number | null>;
  /** Color tone of the series. If omitted, cycles accent → success → warning → danger → muted in series order. */
  tone?: ChartTone;
};

export type ChartProps = {
  series: ReadonlyArray<ChartSeries>;
  /** X-axis tick labels. Correspond to the indices of the series data. If omitted, 1-based numbers. */
  categories?: ReadonlyArray<string>;
  /** 'line' (line chart, default) or 'bar'. */
  kind?: 'line' | 'bar';
  /** Approximate number of Y-axis ticks (default 5). */
  yTicks?: number;
  /** Fixed lower and upper bounds of the Y axis. If omitted, round values are chosen from the data. */
  yMin?: number;
  yMax?: number;
  /** Display formatting for Y-axis values. */
  formatY?: (value: number) => string;
  /** Whether to draw horizontal grid lines (default true). */
  grid?: boolean;
  /** Whether to show the legend (default true). */
  legend?: boolean;
  /** Size of the drawing area's coordinate system (the display stretches to the full width). */
  width?: number;
  height?: number;
  /** When set, controlled mode (index of the focused category; null means none selected). */
  activeIndex?: number | null;
  /** Initial value in uncontrolled mode. */
  defaultActiveIndex?: number | null;
  onActiveIndexChange?: (index: number | null) => void;
  /** Heading (also used as the accessible name). */
  title?: ReactNode;
  /** When true, ignores interaction (display only). */
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'>;

/**
 * Default cycling order of series color tones (CompositeChart assigns in the same order).
 * @internal
 */
export const CHART_TONES: readonly ChartTone[] = ['accent', 'success', 'warning', 'danger', 'muted'];
const TONES = CHART_TONES;
const MARGIN = { top: 12, right: 16, bottom: 28, left: 56 };

/** Builds round ticks in steps of 1, 2, or 5 × 10^n. */
export function niceTicks(min: number, max: number, count: number): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0];
  if (min === max) {
    const pad = Math.abs(min) || 1;
    min -= pad;
    max += pad;
  }
  const rough = (max - min) / Math.max(1, count);
  const pow = 10 ** Math.floor(Math.log10(rough));
  const f = rough / pow;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow;
  const first = Math.floor(min / step + 1e-9);
  const last = Math.ceil(max / step - 1e-9);
  const ticks: number[] = [];
  for (let k = first; k <= last; k++) ticks.push(k * step);
  return ticks;
}

const defaultFormat = (v: number) => String(Math.round(v * 1e6) / 1e6);
const isNum = (v: number | null | undefined): v is number => typeof v === 'number' && Number.isFinite(v);

/** A chart (line / bar) with axes, ticks, and multiple series. Selecting a category with the arrow keys updates the value readout. */
export function Chart({
  series,
  categories,
  kind = 'line',
  yTicks = 5,
  yMin,
  yMax,
  formatY = defaultFormat,
  grid = true,
  legend = true,
  width = 480,
  height = 240,
  activeIndex,
  defaultActiveIndex = null,
  onActiveIndexChange,
  title,
  disabled = false,
  className,
  onKeyDown,
  'aria-label': ariaLabel,
  ...rest
}: ChartProps) {
  const titleId = useId();
  const plotRef = useRef<SVGSVGElement>(null);
  const [inner, setInner] = useState<number | null>(defaultActiveIndex);

  const count = Math.max(0, ...series.map((s) => s.data.length), categories?.length ?? 0);
  const clampIndex = (i: number | null) =>
    i === null || count === 0 ? null : Math.min(count - 1, Math.max(0, Math.round(i)));
  const current = clampIndex(activeIndex !== undefined ? activeIndex : inner);

  const values = series.flatMap((s) => s.data.filter(isNum));
  let lo = yMin ?? (values.length ? Math.min(...values) : 0);
  let hi = yMax ?? (values.length ? Math.max(...values) : 1);
  if (kind === 'bar') {
    if (yMin === undefined) lo = Math.min(lo, 0);
    if (yMax === undefined) hi = Math.max(hi, 0);
  }
  const ticks = niceTicks(lo, hi, yTicks);
  const domainMin = yMin ?? ticks[0]!;
  const domainMax = yMax ?? ticks[ticks.length - 1]!;
  const span = domainMax - domainMin || 1;
  const visibleTicks = ticks.filter((t) => t >= domainMin - 1e-9 && t <= domainMax + 1e-9);

  const plotW = width - MARGIN.left - MARGIN.right;
  const plotH = height - MARGIN.top - MARGIN.bottom;
  const yOf = (v: number) =>
    MARGIN.top + plotH - ((Math.min(domainMax, Math.max(domainMin, v)) - domainMin) / span) * plotH;
  const slot = count > 0 ? plotW / count : plotW;
  const xOf = (i: number) =>
    kind === 'bar'
      ? MARGIN.left + slot * (i + 0.5)
      : count > 1
        ? MARGIN.left + (plotW * i) / (count - 1)
        : MARGIN.left + plotW / 2;
  const label = (i: number) => categories?.[i] ?? String(i + 1);
  const toneOf = (s: ChartSeries, idx: number): ChartTone => s.tone ?? TONES[idx % TONES.length]!;
  const labelEvery = Math.max(1, Math.ceil(count / 8));
  const zeroY = domainMin <= 0 && domainMax >= 0 ? yOf(0) : null;

  const change = (next: number | null) => {
    const n = clampIndex(next);
    if (n === current) return;
    if (activeIndex === undefined) setInner(n);
    onActiveIndexChange?.(n);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled || count === 0) return;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        change(current === null ? 0 : current + 1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        change(current === null ? count - 1 : current - 1);
        break;
      case 'Home':
        event.preventDefault();
        change(0);
        break;
      case 'End':
        event.preventDefault();
        change(count - 1);
        break;
      case 'Escape':
        if (current !== null) {
          event.preventDefault();
          change(null);
        }
        break;
    }
  };

  const handlePointer = (event: PointerEvent<SVGSVGElement>) => {
    if (disabled || count === 0) return;
    const box = plotRef.current?.getBoundingClientRect();
    if (!box || box.width === 0) return;
    const x = ((event.clientX - box.left) / box.width) * width;
    const i =
      kind === 'bar'
        ? Math.floor((x - MARGIN.left) / slot)
        : count > 1
          ? Math.round(((x - MARGIN.left) / plotW) * (count - 1))
          : 0;
    change(i);
  };

  const readout =
    current === null
      ? ''
      : `${label(current)}: ` +
        series.map((s) => `${s.name} ${isNum(s.data[current]) ? formatY(s.data[current]) : '―'}`).join('、');

  const hasTitle = title !== undefined && title !== null;
  const barW = (slot * 0.7) / Math.max(1, series.length);
  const classes = ['rgu-chart', disabled ? 'rgu-chart--disabled' : '', className].filter(Boolean).join(' ');

  return (
    <div {...rest} className={classes} data-kind={kind}>
      {hasTitle && (
        <div id={titleId} className="rgu-chart__title">
          {title}
        </div>
      )}
      <div
        className="rgu-chart__frame"
        role="group"
        tabIndex={disabled ? -1 : 0}
        aria-labelledby={hasTitle ? titleId : undefined}
        aria-label={hasTitle ? undefined : ariaLabel}
        aria-disabled={disabled || undefined}
        onKeyDown={handleKeyDown}
      >
        <svg
          ref={plotRef}
          className="rgu-chart__svg"
          viewBox={`0 0 ${width} ${height}`}
          aria-hidden="true"
          focusable="false"
          onPointerDown={handlePointer}
          onPointerMove={(e) => {
            if (e.buttons > 0) handlePointer(e);
          }}
        >
          {visibleTicks.map((t) => (
            <g key={`y${t}`}>
              {grid && (
                <line className="rgu-chart__grid" x1={MARGIN.left} x2={MARGIN.left + plotW} y1={yOf(t)} y2={yOf(t)} />
              )}
              <text
                className="rgu-chart__tick rgu-chart__tick--y"
                x={MARGIN.left - 6}
                y={yOf(t)}
                textAnchor="end"
                dominantBaseline="middle"
              >
                {formatY(t)}
              </text>
            </g>
          ))}
          {zeroY !== null && (
            <line className="rgu-chart__zero" x1={MARGIN.left} x2={MARGIN.left + plotW} y1={zeroY} y2={zeroY} />
          )}
          <line className="rgu-chart__axis" x1={MARGIN.left} x2={MARGIN.left} y1={MARGIN.top} y2={MARGIN.top + plotH} />
          <line
            className="rgu-chart__axis"
            x1={MARGIN.left}
            x2={MARGIN.left + plotW}
            y1={MARGIN.top + plotH}
            y2={MARGIN.top + plotH}
          />
          {Array.from({ length: count }, (_, i) =>
            i % labelEvery === 0 ? (
              <text
                key={`x${i}`}
                className="rgu-chart__tick rgu-chart__tick--x"
                x={xOf(i)}
                y={MARGIN.top + plotH + 6}
                textAnchor="middle"
                dominantBaseline="hanging"
              >
                {label(i)}
              </text>
            ) : null,
          )}
          {current !== null && (
            <line
              className="rgu-chart__cursor"
              x1={xOf(current)}
              x2={xOf(current)}
              y1={MARGIN.top}
              y2={MARGIN.top + plotH}
            />
          )}
          {series.map((s, si) => {
            const tone = toneOf(s, si);
            const cls = `rgu-chart__series rgu-chart__series--${tone}`;
            if (kind === 'bar') {
              const base = yOf(0);
              return (
                <g key={s.name + si} className={cls} data-series={s.name}>
                  {s.data.map((v, i) => {
                    if (!isNum(v)) return null;
                    const y = yOf(v);
                    const x = xOf(i) - (barW * series.length) / 2 + barW * si;
                    return (
                      <rect
                        key={i}
                        className="rgu-chart__bar"
                        x={x}
                        y={Math.min(y, base)}
                        width={barW}
                        height={Math.abs(base - y)}
                        data-active={i === current || undefined}
                      />
                    );
                  })}
                </g>
              );
            }
            const segments: string[] = [];
            let run: string[] = [];
            s.data.forEach((v, i) => {
              if (isNum(v)) run.push(`${xOf(i)},${yOf(v)}`);
              else if (run.length) {
                segments.push(run.join(' '));
                run = [];
              }
            });
            if (run.length) segments.push(run.join(' '));
            return (
              <g key={s.name + si} className={cls} data-series={s.name}>
                {segments.map((pts, k) => (
                  <polyline key={k} className="rgu-chart__line" points={pts} />
                ))}
                {s.data.map((v, i) =>
                  isNum(v) ? (
                    <rect
                      key={i}
                      className="rgu-chart__point"
                      x={xOf(i) - 3}
                      y={yOf(v) - 3}
                      width={6}
                      height={6}
                      data-active={i === current || undefined}
                    />
                  ) : null,
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="rgu-chart__readout" aria-live="polite">
        {readout}
      </div>
      {legend && (
        <ul className="rgu-chart__legend">
          {series.map((s, si) => (
            <li key={s.name + si} className={`rgu-chart__legend-item rgu-chart__series--${toneOf(s, si)}`}>
              <span className="rgu-chart__swatch" aria-hidden="true" />
              {s.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
