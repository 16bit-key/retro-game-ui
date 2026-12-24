import { useId, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';

export type BubblePoint = {
  id: string;
  x: number;
  y: number;
  /** Value that determines the bubble's size. Proportional to area (0 or less gets the minimum size). */
  size: number;
  /** Name used for screen readers, tooltips, and the value readout. */
  label?: string;
  /** Series name. Bubbles with the same name get the same color (the theme's series colors are assigned in order). */
  series?: string;
  disabled?: boolean;
};

export type BubbleChartProps = {
  data: BubblePoint[];
  /** Logical size of the drawing area (viewBox). The display size stretches with CSS. */
  width?: number;
  height?: number;
  /** Lower and upper bounds of the bubble radius (logical units). */
  minRadius?: number;
  maxRadius?: number;
  /** Range of the axes. If omitted, determined from the data. */
  xDomain?: [number, number];
  yDomain?: [number, number];
  xLabel?: ReactNode;
  yLabel?: ReactNode;
  /** Format of the axis ticks. */
  formatX?: (value: number) => string;
  formatY?: (value: number) => string;
  /** When set, controlled mode (id of the chosen bubble; null when nothing is selected). */
  selected?: string | null;
  /** Initial selection in uncontrolled mode. */
  defaultSelected?: string | null;
  /** Called when the bubble selection changes (click, Enter / Space). Acting on the same bubble again gives null. */
  onSelectedChange?: (id: string | null) => void;
  /** Makes the whole component non-interactive. */
  disabled?: boolean;
  /** Name of the whole (required. Read aloud as a summary of the whole chart). */
  'aria-label': string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'aria-label'>;

const SERIES_COUNT = 4;
const PAD = { top: 12, right: 16, bottom: 34, left: 44 };
const TICKS = 5;

function niceStep(rough: number): number {
  const exp = Math.floor(Math.log10(rough));
  const base = 10 ** exp;
  const f = rough / base;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return nice * base;
}

/** Returns round ticks that cover [min, max]. */
function makeScale(domain: [number, number]): { min: number; max: number; ticks: number[] } {
  let [min, max] = domain;
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    min = 0;
    max = 1;
  }
  if (min > max) [min, max] = [max, min];
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const step = niceStep((max - min) / (TICKS - 1));
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Number(v.toFixed(10)));
  return { min: lo, max: hi, ticks };
}

function extent(values: number[]): [number, number] {
  const finite = values.filter(Number.isFinite);
  if (finite.length === 0) return [0, 1];
  return [Math.min(...finite), Math.max(...finite)];
}

const defaultFormat = (v: number) => String(v);

/** Bubble chart. Shows three values in one figure: the x and y position and the area of size. Move between bubbles with the arrow keys and choose with Enter / Space. */
export function BubbleChart({
  data,
  width = 400,
  height = 260,
  minRadius = 5,
  maxRadius = 26,
  xDomain,
  yDomain,
  xLabel,
  yLabel,
  formatX = defaultFormat,
  formatY = defaultFormat,
  selected,
  defaultSelected = null,
  onSelectedChange,
  disabled = false,
  className,
  'aria-label': ariaLabel,
  ...rest
}: BubbleChartProps) {
  const baseId = useId();
  const [inner, setInner] = useState<string | null>(defaultSelected);
  const [active, setActive] = useState<string | undefined>(undefined);
  const bubbleRefs = useRef<Map<string, SVGGElement>>(new Map());
  const classes = ['rgu-bubble-chart', disabled ? 'rgu-bubble-chart--disabled' : '', className]
    .filter(Boolean)
    .join(' ');

  const current = selected !== undefined ? selected : inner;
  const usable = (p: BubblePoint | undefined): p is BubblePoint => !!p && !disabled && !p.disabled;

  const xs = makeScale(xDomain ?? extent(data.map((p) => p.x)));
  const ys = makeScale(yDomain ?? extent(data.map((p) => p.y)));
  const plotW = Math.max(width - PAD.left - PAD.right, 1);
  const plotH = Math.max(height - PAD.top - PAD.bottom, 1);
  const px = (v: number) => PAD.left + ((v - xs.min) / (xs.max - xs.min)) * plotW;
  const py = (v: number) => PAD.top + plotH - ((v - ys.min) / (ys.max - ys.min)) * plotH;

  const maxSize = Math.max(0, ...data.map((p) => (Number.isFinite(p.size) ? p.size : 0)));
  const lo = Math.min(minRadius, maxRadius);
  const hi = Math.max(minRadius, maxRadius);
  const radius = (size: number) =>
    maxSize > 0 && size > 0 ? lo + (hi - lo) * Math.sqrt(Math.min(size, maxSize) / maxSize) : lo;

  const seriesNames: string[] = [];
  for (const p of data) {
    const name = p.series ?? '';
    if (!seriesNames.includes(name)) seriesNames.push(name);
  }
  const seriesClass = (p: BubblePoint) =>
    `rgu-bubble-chart__s${seriesNames.indexOf(p.series ?? '') % SERIES_COUNT}`;
  const legendNames = seriesNames.filter((n) => n !== '');

  // Draw large bubbles first so small bubbles are not hidden. Focus order and movement order stay in data order.
  const drawOrder = [...data].sort((a, b) => b.size - a.size);

  const tabStop =
    data.find((p) => p.id === active && usable(p)) ?? data.find((p) => p.id === current && usable(p)) ?? data.find(usable);

  const toggle = (point: BubblePoint) => {
    if (!usable(point)) return;
    const next = current === point.id ? null : point.id;
    if (selected === undefined) setInner(next);
    onSelectedChange?.(next);
  };

  const focusPoint = (point: BubblePoint | undefined) => {
    if (!usable(point)) return;
    setActive(point.id);
    bubbleRefs.current.get(point.id)?.focus();
  };

  const move = (from: BubblePoint, step: 1 | -1) => {
    const start = data.indexOf(from);
    for (let i = start + step; i >= 0 && i < data.length; i += step) {
      if (usable(data[i])) {
        focusPoint(data[i]);
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<SVGGElement>, point: BubblePoint) => {
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        move(point, 1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        move(point, -1);
        break;
      case 'Home':
        event.preventDefault();
        focusPoint(data.find(usable));
        break;
      case 'End':
        event.preventDefault();
        focusPoint([...data].reverse().find(usable));
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        toggle(point);
        break;
    }
  };

  const describe = (p: BubblePoint) =>
    `${p.label ?? p.id}: x ${formatX(p.x)}, y ${formatY(p.y)}, size ${p.size}`;
  const selectedPoint = data.find((p) => p.id === current);
  const readoutId = `${baseId}-readout`;

  return (
    <div {...rest} className={classes} aria-disabled={disabled || undefined}>
      <svg
        className="rgu-bubble-chart__svg"
        viewBox={`0 0 ${width} ${height}`}
        role="group"
        aria-label={ariaLabel}
        aria-describedby={readoutId}
      >
        {ys.ticks.map((t) => (
          <g key={`y${t}`}>
            <line className="rgu-bubble-chart__grid" x1={PAD.left} x2={PAD.left + plotW} y1={py(t)} y2={py(t)} />
            <text className="rgu-bubble-chart__tick" x={PAD.left - 6} y={py(t)} textAnchor="end" dominantBaseline="middle">
              {formatY(t)}
            </text>
          </g>
        ))}
        {xs.ticks.map((t) => (
          <g key={`x${t}`}>
            <line className="rgu-bubble-chart__grid" x1={px(t)} x2={px(t)} y1={PAD.top} y2={PAD.top + plotH} />
            <text className="rgu-bubble-chart__tick" x={px(t)} y={PAD.top + plotH + 14} textAnchor="middle">
              {formatX(t)}
            </text>
          </g>
        ))}
        <rect className="rgu-bubble-chart__frame" x={PAD.left} y={PAD.top} width={plotW} height={plotH} />
        {drawOrder.map((p) => {
          const isSelected = p.id === current;
          const off = !usable(p);
          const cls = [
            'rgu-bubble-chart__bubble',
            seriesClass(p),
            isSelected ? 'rgu-bubble-chart__bubble--selected' : '',
            off ? 'rgu-bubble-chart__bubble--disabled' : '',
          ]
            .filter(Boolean)
            .join(' ');
          const r = radius(p.size);
          return (
            <g
              key={p.id}
              ref={(el) => {
                if (el) bubbleRefs.current.set(p.id, el);
                else bubbleRefs.current.delete(p.id);
              }}
              role="button"
              aria-label={describe(p)}
              aria-pressed={isSelected}
              aria-disabled={off || undefined}
              tabIndex={tabStop?.id === p.id ? 0 : -1}
              className={cls}
              onClick={() => toggle(p)}
              onFocus={() => usable(p) && setActive(p.id)}
              onKeyDown={(e) => handleKeyDown(e, p)}
            >
              <title>{describe(p)}</title>
              <circle className="rgu-bubble-chart__disc" cx={px(p.x)} cy={py(p.y)} r={r} />
              <circle className="rgu-bubble-chart__ring" cx={px(p.x)} cy={py(p.y)} r={r} />
            </g>
          );
        })}
        {xLabel !== undefined && xLabel !== null && (
          <text className="rgu-bubble-chart__axis-label" x={PAD.left + plotW / 2} y={height - 4} textAnchor="middle">
            {xLabel}
          </text>
        )}
        {yLabel !== undefined && yLabel !== null && (
          <text
            className="rgu-bubble-chart__axis-label"
            transform={`translate(10 ${PAD.top + plotH / 2}) rotate(-90)`}
            textAnchor="middle"
          >
            {yLabel}
          </text>
        )}
      </svg>
      <div id={readoutId} className="rgu-bubble-chart__readout" aria-live="polite">
        {selectedPoint ? describe(selectedPoint) : ''}
      </div>
      {legendNames.length > 0 && (
        <ul className="rgu-bubble-chart__legend">
          {legendNames.map((name) => (
            <li key={name} className="rgu-bubble-chart__legend-item">
              <span
                className={`rgu-bubble-chart__swatch rgu-bubble-chart__s${seriesNames.indexOf(name) % SERIES_COUNT}`}
                aria-hidden="true"
              />
              {name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
