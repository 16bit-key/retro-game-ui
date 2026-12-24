import { useId } from 'react';
import type { HTMLAttributes } from 'react';

export type RadarAxis = {
  label: string;
  /** Maximum value of this axis. If omitted, the overall max. */
  max?: number;
};

export type RadarSeries = {
  name: string;
  /** Values in the same order as the axes. Missing entries are treated as 0. */
  values: number[];
};

export type RadarChartProps = {
  axes: RadarAxis[];
  series: RadarSeries[];
  /** Overall maximum value. Default 100. */
  max?: number;
  /** Number of ticks (concentric polygons). Default 4. */
  levels?: number;
  /** Whether to show a legend of series names. By default, shown when there are 2 or more series. */
  legend?: boolean;
  /** When not specified, the default name is "Radar chart (axis names…): series names…". */
  'aria-label'?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'role'>;

const SIZE = 240;
const CENTER = SIZE / 2;
const RADIUS = 80;
const LABEL_RADIUS = RADIUS + 14;
const SERIES_TONES = 4;

function point(index: number, count: number, ratio: number, radius = RADIUS) {
  const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
  return [CENTER + Math.cos(angle) * radius * ratio, CENTER + Math.sin(angle) * radius * ratio] as const;
}

function toPoints(coords: ReadonlyArray<readonly [number, number]>) {
  return coords.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
}

function ratioOf(value: number | undefined, max: number) {
  if (!(max > 0) || value === undefined || !Number.isFinite(value)) return 0;
  return Math.min(Math.max(value, 0), max) / max;
}

/** Radar chart (a spider-web chart of polygons). Display-only. With 3 or more axes it forms a polygon. */
export function RadarChart({
  axes,
  series,
  max = 100,
  levels = 4,
  legend,
  className,
  'aria-label': ariaLabel,
  ...rest
}: RadarChartProps) {
  const descId = useId();
  const count = axes.length;
  const levelCount = Math.max(1, Math.floor(levels));
  const showLegend = legend ?? series.length > 1;
  const drawable = count >= 3;
  const classes = ['rgu-radar', className].filter(Boolean).join(' ');

  const summary = series
    .map((s) => `${s.name}: ${axes.map((a, i) => `${a.label} ${s.values[i] ?? 0}`).join('、')}`)
    .join(' / ');

  // When aria-label is not specified, build a default name from the axes and series (never leave the name empty).
  const defaultLabel = `レーダーチャート（${axes.map((a) => a.label).join('・')}）${
    series.length > 0 ? `: ${series.map((s) => s.name).join('、')}` : ''
  }`;

  return (
    <div {...rest} className={classes}>
      <svg
        className="rgu-radar__svg"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label={ariaLabel ?? defaultLabel}
        aria-describedby={descId}
      >
        <desc id={descId}>{summary}</desc>
        {drawable &&
          Array.from({ length: levelCount }, (_, l) => (
            <polygon
              key={l}
              className="rgu-radar__grid"
              points={toPoints(axes.map((_a, i) => point(i, count, (l + 1) / levelCount)))}
            />
          ))}
        {axes.map((axis, i) => {
          const [x, y] = point(i, count, 1);
          const [lx, ly] = point(i, count, 1, LABEL_RADIUS);
          const anchor = Math.abs(lx - CENTER) < 1 ? 'middle' : lx > CENTER ? 'start' : 'end';
          return (
            <g key={i}>
              <line className="rgu-radar__axis" x1={CENTER} y1={CENTER} x2={x} y2={y} />
              <text className="rgu-radar__label" x={lx} y={ly} textAnchor={anchor} dominantBaseline="middle">
                {axis.label}
              </text>
            </g>
          );
        })}
        {drawable &&
          series.map((s, si) => {
            const tone = (si % SERIES_TONES) + 1;
            const coords = axes.map((axis, i) => point(i, count, ratioOf(s.values[i], axis.max ?? max)));
            return (
              <g key={si} className={`rgu-radar__series rgu-radar__series--${tone}`}>
                <polygon className="rgu-radar__area" points={toPoints(coords)} />
                {coords.map(([x, y], i) => (
                  <circle key={i} className="rgu-radar__dot" cx={x} cy={y} r={2.5} />
                ))}
              </g>
            );
          })}
      </svg>
      {showLegend && (
        <ul className="rgu-radar__legend">
          {series.map((s, si) => (
            <li key={si} className="rgu-radar__legend-item">
              <span
                className={`rgu-radar__swatch rgu-radar__swatch--${(si % SERIES_TONES) + 1}`}
                aria-hidden="true"
              />
              {s.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
