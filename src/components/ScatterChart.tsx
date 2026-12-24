import { useId, useRef, useState } from 'react';
import type { KeyboardEvent, SVGAttributes } from 'react';

export interface ScatterPoint {
  x: number;
  y: number;
  /** Accessible name of the point. If omitted, built from the series name and coordinates. */
  label?: string;
}

export interface ScatterSeries {
  name: string;
  points: ScatterPoint[];
}

export interface ScatterChartProps
  extends Omit<SVGAttributes<SVGSVGElement>, 'viewBox' | 'children' | 'defaultValue' | 'onChange'> {
  series: ScatterSeries[];
  /** Selected point (`<series index>-<point index>`). When given, controlled mode. null means no selection. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null, point: ScatterPoint, seriesIndex: number) => void;
  /** Make points unselectable (display only). */
  disabled?: boolean;
  /** Approximate number of ticks. */
  ticks?: number;
  xLabel?: string;
  yLabel?: string;
  /** Fix the axis range. If omitted, decided from the data. Points outside a fixed range are not drawn and are excluded from selection and key navigation. */
  xDomain?: [number, number];
  yDomain?: [number, number];
}

const W = 200;
const H = 120;
const PAD = { left: 24, right: 8, top: 8, bottom: 22 };
const R = 2.5;
const HIT_R = 6;

function niceStep(span: number, count: number): number {
  const raw = span / Math.max(1, count);
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / pow;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow;
}

/** Expands a range to nice ticks and returns the tick values. */
function axis(min: number, max: number, count: number, fixed?: [number, number]) {
  let lo = fixed ? fixed[0] : min;
  let hi = fixed ? fixed[1] : max;
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) {
    lo = 0;
    hi = 1;
  }
  if (lo === hi) {
    lo -= 1;
    hi += 1;
  }
  const step = niceStep(hi - lo, count);
  if (!fixed) {
    lo = Math.floor(lo / step) * step;
    hi = Math.ceil(hi / step) * step;
  }
  const values: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step / 1e6; v += step) {
    values.push(Number(v.toPrecision(12)));
  }
  return { lo, hi, values };
}

const MARKERS = ['circle', 'square', 'diamond', 'triangle'] as const;

function Marker({ kind, cx, cy }: { kind: (typeof MARKERS)[number]; cx: number; cy: number }) {
  if (kind === 'circle') return <circle cx={cx} cy={cy} r={R} />;
  const d =
    kind === 'square'
      ? `M${cx - R},${cy - R}h${2 * R}v${2 * R}h${-2 * R}z`
      : kind === 'diamond'
        ? `M${cx},${cy - R * 1.3}L${cx + R * 1.3},${cy}L${cx},${cy + R * 1.3}L${cx - R * 1.3},${cy}z`
        : `M${cx},${cy - R * 1.2}L${cx + R * 1.2},${cy + R}L${cx - R * 1.2},${cy + R}z`;
  return <path d={d} />;
}

/** Scatter plot with axes and ticks. The marker shape and color change per series, and points can be selected with arrow keys. Size is decided by CSS. */
export function ScatterChart({
  series,
  value,
  defaultValue = null,
  onValueChange,
  disabled = false,
  ticks = 5,
  xLabel,
  yLabel,
  xDomain,
  yDomain,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  ...rest
}: ScatterChartProps) {
  const uid = useId();
  const [inner, setInner] = useState<string | null>(defaultValue);
  const controlled = value !== undefined;
  const selected = controlled ? value : inner;
  const refs = useRef(new Map<string, SVGGElement>());

  // Drop non-finite points. The key is built from the original index (pi) in the points the consumer passed, so keep that index
  const finite = series.map((s) =>
    s.points.map((p, pi) => ({ p, pi })).filter(({ p }) => Number.isFinite(p.x) && Number.isFinite(p.y)),
  );
  const all = finite.flat();
  const xs = all.map(({ p }) => p.x);
  const ys = all.map(({ p }) => p.y);
  const ax = axis(Math.min(...xs), Math.max(...xs), ticks, xDomain);
  const ay = axis(Math.min(...ys), Math.max(...ys), ticks, yDomain);
  // When the range is fixed, points outside it are not drawn (and are excluded from selection and key navigation)
  const clean = finite.map((pts) =>
    pts.filter(({ p }) => p.x >= ax.lo && p.x <= ax.hi && p.y >= ay.lo && p.y <= ay.hi),
  );
  const px = (v: number) => PAD.left + ((v - ax.lo) / (ax.hi - ax.lo)) * (W - PAD.left - PAD.right);
  const py = (v: number) => H - PAD.bottom - ((v - ay.lo) / (ay.hi - ay.lo)) * (H - PAD.top - PAD.bottom);

  const keys: string[] = clean.flatMap((pts, si) => pts.map(({ pi }) => si + '-' + pi));
  // If no point is selected, make the first one the Tab entry point
  const tabKey = selected !== null && keys.includes(selected) ? selected : keys[0];

  const select = (key: string) => {
    if (disabled) return;
    const [si, pi] = key.split('-').map(Number) as [number, number];
    if (!controlled) setInner(key);
    const point = series[si]?.points[pi];
    if (point) onValueChange?.(key, point, si);
  };

  const onKeyDown = (e: KeyboardEvent<SVGGElement>, key: string) => {
    if (disabled) return;
    const i = keys.indexOf(key);
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = Math.min(keys.length - 1, i + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = Math.max(0, i - 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = keys.length - 1;
    if (next !== null) {
      e.preventDefault();
      refs.current.get(keys[next]!)?.focus();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select(key);
    }
  };

  const classes = ['rgu-scatter', disabled && 'rgu-scatter--disabled', className].filter(Boolean).join(' ');
  const labelled = ariaLabel !== undefined || labelledBy !== undefined;

  return (
    <svg
      {...rest}
      className={classes}
      viewBox={'0 0 ' + W + ' ' + H}
      role={labelled ? 'group' : undefined}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-disabled={disabled || undefined}
    >
      <rect
        className="rgu-scatter__plot"
        x={PAD.left}
        y={PAD.top}
        width={W - PAD.left - PAD.right}
        height={H - PAD.top - PAD.bottom}
      />
      {ax.values.map((v) => (
        <g key={'x' + v}>
          <line className="rgu-scatter__grid" x1={px(v)} x2={px(v)} y1={PAD.top} y2={H - PAD.bottom} />
          <text className="rgu-scatter__tick" x={px(v)} y={H - PAD.bottom + 8} textAnchor="middle">
            {v}
          </text>
        </g>
      ))}
      {ay.values.map((v) => (
        <g key={'y' + v}>
          <line className="rgu-scatter__grid" x1={PAD.left} x2={W - PAD.right} y1={py(v)} y2={py(v)} />
          <text className="rgu-scatter__tick" x={PAD.left - 3} y={py(v)} textAnchor="end" dominantBaseline="middle">
            {v}
          </text>
        </g>
      ))}
      {xLabel && (
        <text className="rgu-scatter__axis-label" x={(PAD.left + W - PAD.right) / 2} y={H - 2} textAnchor="middle">
          {xLabel}
        </text>
      )}
      {yLabel && (
        <text
          className="rgu-scatter__axis-label"
          transform={'translate(4 ' + (PAD.top + H - PAD.bottom) / 2 + ') rotate(-90)'}
          textAnchor="middle"
        >
          {yLabel}
        </text>
      )}
      {clean.map((pts, si) =>
        pts.map(({ p, pi }) => {
          const key = si + '-' + pi;
          const isSel = selected === key;
          const name = p.label ?? series[si]!.name + '（' + p.x + ', ' + p.y + '）';
          const cls =
            'rgu-scatter__point rgu-scatter__point--s' +
            ((si % MARKERS.length) + 1) +
            (isSel ? ' rgu-scatter__point--selected' : '');
          return (
            <g
              key={uid + key}
              ref={(el) => {
                if (el) refs.current.set(key, el);
                else refs.current.delete(key);
              }}
              className={cls}
              role="button"
              aria-label={name}
              aria-pressed={isSel}
              aria-disabled={disabled || undefined}
              tabIndex={disabled ? -1 : key === tabKey ? 0 : -1}
              onClick={() => select(key)}
              onKeyDown={(e) => onKeyDown(e, key)}
            >
              {/* Transparent hit area for touch */}
              <circle className="rgu-scatter__hit" cx={px(p.x)} cy={py(p.y)} r={HIT_R} fill="transparent" stroke="none" />
              <Marker kind={MARKERS[si % MARKERS.length]!} cx={px(p.x)} cy={py(p.y)} />
            </g>
          );
        }),
      )}
    </svg>
  );
}
