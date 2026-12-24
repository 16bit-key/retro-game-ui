import { useId } from 'react';
import type { HTMLAttributes } from 'react';

export interface PieChartDatum {
  label: string;
  /** A finite number of 0 or more. Anything else (negative, NaN, etc.) is treated as 0 and not drawn. */
  value: number;
}

export interface PieChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  data: PieChartDatum[];
  /** Makes it a donut shape with the center cut out. */
  donut?: boolean;
  /** Shows the legend (label, value, ratio). Default true. */
  showLegend?: boolean;
  /** Formats how the legend values are displayed. */
  formatValue?: (value: number) => string;
}

const SIZE = 100;
const CENTER = SIZE / 2;
const OUTER = 48;
const INNER = 26;
const SERIES = 6;

const num = (n: number) => Number(n.toFixed(3));
const point = (r: number, angle: number) => `${num(CENTER + r * Math.sin(angle))} ${num(CENTER - r * Math.cos(angle))}`;

/** Path of one sector (or donut arc). Clockwise from 12 o'clock. */
function slicePath(start: number, end: number, inner: number): string {
  const large = end - start > Math.PI ? 1 : 0;
  const outerArc = `A ${OUTER} ${OUTER} 0 ${large} 1 ${point(OUTER, end)}`;
  if (inner <= 0) return `M ${CENTER} ${CENTER} L ${point(OUTER, start)} ${outerArc} Z`;
  return `M ${point(OUTER, start)} ${outerArc} L ${point(inner, end)} A ${inner} ${inner} 0 ${large} 0 ${point(inner, start)} Z`;
}

/** Shows composition ratios as a circle. Series colors use the theme's --rgu-chart-1 to 6 in order. */
export function PieChart({
  data,
  donut = false,
  showLegend = true,
  formatValue = String,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  ...rest
}: PieChartProps) {
  const legendId = useId();
  const items = data.map((d, i) => ({
    label: d.label,
    value: d.value,
    amount: Number.isFinite(d.value) && d.value > 0 ? d.value : 0,
    series: (i % SERIES) + 1,
  }));
  const total = items.reduce((sum, d) => sum + d.amount, 0);
  const inner = donut ? INNER : 0;
  const percent = (amount: number) => (total > 0 ? Math.round((amount / total) * 100) : 0);

  let cursor = 0;
  const slices = items.map((d) => {
    if (total <= 0 || d.amount <= 0) return null;
    const start = cursor;
    cursor += (d.amount / total) * Math.PI * 2;
    // With a single item the arc cannot close, so split it into two semicircles
    const full = d.amount === total;
    const path = full
      ? `${slicePath(0, Math.PI, inner)} ${slicePath(Math.PI, Math.PI * 2, inner)}`
      : slicePath(start, cursor, inner);
    return { ...d, path };
  });

  const summary = items.map((d) => `${d.label} ${percent(d.amount)}%`).join('、');
  const classes = ['rgu-pie', className].filter(Boolean).join(' ');

  return (
    <div {...rest} className={classes}>
      <svg
        className="rgu-pie__chart"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label={ariaLabel ?? (labelledBy === undefined ? summary : undefined)}
        aria-labelledby={labelledBy}
        aria-describedby={showLegend ? legendId : undefined}
      >
        {total <= 0 && <circle className="rgu-pie__empty" cx={CENTER} cy={CENTER} r={OUTER} />}
        {slices.map(
          (s, i) =>
            s && (
              <path
                key={i}
                className={`rgu-pie__slice rgu-pie__slice--${s.series}`}
                d={s.path}
                fillRule="evenodd"
              >
                <title>{`${s.label}: ${formatValue(s.value)}（${percent(s.amount)}%）`}</title>
              </path>
            ),
        )}
      </svg>
      {showLegend && (
        <ul id={legendId} className="rgu-pie__legend">
          {items.map((d, i) => (
            <li key={i} className="rgu-pie__legend-item">
              <span className={`rgu-pie__swatch rgu-pie__slice--${d.series}`} aria-hidden="true" />
              <span className="rgu-pie__legend-label">{d.label}</span>
              <span className="rgu-pie__legend-value">
                {formatValue(d.value)}（{percent(d.amount)}%）
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
