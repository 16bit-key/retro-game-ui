import type { SVGAttributes } from 'react';

export interface RoseChartDatum {
  label: string;
  value: number;
}

export interface RoseChartProps extends Omit<SVGAttributes<SVGSVGElement>, 'viewBox' | 'children'> {
  /** Sequence of items. Each item becomes a sector of the same angle, and the larger the value, the further the sector extends outward (area proportional to the value). */
  data: RoseChartDatum[];
  /** Value corresponding to the outer edge (maximum radius). If omitted, the maximum of data. At 0 or below or non-finite, nothing is drawn. */
  max?: number;
  /** Draws guide rings. */
  grid?: boolean;
}

const SIZE = 100;
const CENTER = SIZE / 2;
const RADIUS = 46;
const TONES = 4;

const fmt = (n: number) => String(Math.round(n * 1000) / 1000);

function sectorPath(r: number, start: number, end: number): string {
  const p = (a: number) => `${fmt(CENTER + r * Math.sin(a))},${fmt(CENTER - r * Math.cos(a))}`;
  const large = end - start > Math.PI ? 1 : 0;
  return `M${CENTER},${CENTER} L${p(start)} A${fmt(r)},${fmt(r)} 0 ${large} 1 ${p(end)} Z`;
}

/** Rose chart that shows quantity by sector radius. Items are arranged clockwise from the 12 o'clock position. Size is set by CSS. */
export function RoseChart({
  data,
  max,
  grid = true,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  ...rest
}: RoseChartProps) {
  const clean = data.map((d) => (Number.isFinite(d.value) && d.value > 0 ? d.value : 0));
  const top = max ?? Math.max(0, ...clean);
  const valid = Number.isFinite(top) && top > 0;
  const step = (Math.PI * 2) / Math.max(data.length, 1);
  const labelled = ariaLabel !== undefined || labelledBy !== undefined;
  const classes = ['rgu-rose-chart', className].filter(Boolean).join(' ');

  return (
    <svg
      {...rest}
      className={classes}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role={labelled ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-hidden={labelled ? undefined : true}
    >
      {grid && (
        <>
          <circle className="rgu-rose-chart__grid" cx={CENTER} cy={CENTER} r={RADIUS} />
          <circle className="rgu-rose-chart__grid" cx={CENTER} cy={CENTER} r={RADIUS / 2} />
        </>
      )}
      {valid &&
        data.map((d, i) => {
          const v = clean[i]!;
          if (v === 0) return null;
          const r = RADIUS * Math.sqrt(Math.min(v / top, 1));
          const tone = `rgu-rose-chart__sector rgu-rose-chart__sector--${i % TONES}`;
          const title = <title>{`${d.label}: ${d.value}`}</title>;
          // With a single item the sector would be a full circle and the arc cannot be drawn, so draw a circle
          if (data.length === 1) {
            return (
              <circle key={i} className={tone} cx={CENTER} cy={CENTER} r={r}>
                {title}
              </circle>
            );
          }
          return (
            <path key={i} className={tone} d={sectorPath(r, i * step, (i + 1) * step)}>
              {title}
            </path>
          );
        })}
    </svg>
  );
}
