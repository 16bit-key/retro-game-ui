import type { HTMLAttributes, ReactNode } from 'react';

export type RadialBarTone = 'accent' | 'normal' | 'warning' | 'danger';

export type RadialBarDatum = {
  label: ReactNode;
  value: number;
  /** Maximum of this series. If unspecified, the chart-wide max. */
  max?: number;
  /** Color shade. If unspecified, cycles in series order. */
  tone?: RadialBarTone;
};

export type RadialBarChartProps = {
  data: RadialBarDatum[];
  /** Overall maximum. Default 100. 0 or less is treated as ratio 0. */
  max?: number;
  /** Show the legend (list of labels and values). Default true. */
  showLegend?: boolean;
  /** Notation of the value in the legend. Default is "value／max". */
  formatValue?: (value: number, max: number) => ReactNode;
  disabled?: boolean;
  'aria-label'?: string;
  'aria-labelledby'?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'aria-label' | 'aria-labelledby'>;

const TONES: RadialBarTone[] = ['accent', 'normal', 'warning', 'danger'];

// Geometry inside the viewBox (units are viewBox coordinates; the on-screen size is decided by CSS).
const VIEW = 100;
const CENTER = VIEW / 2;
const OUTER = 46;
const STROKE = 6;
const STEP = 8;

const clamp = (value: number, max: number) =>
  max > 0 && Number.isFinite(max) && Number.isFinite(value) ? Math.min(Math.max(value, 0), max) : 0;

const defaultFormat = (value: number, max: number) => `${value}／${max}`;

/** Radial bar chart. Shows series as concentric arcs (the outermost is the first series). */
export function RadialBarChart({
  data,
  max = 100,
  showLegend = true,
  formatValue = defaultFormat,
  disabled = false,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...rest
}: RadialBarChartProps) {
  const classes = ['rgu-radial-bar-chart', className].filter(Boolean).join(' ');
  const rows = data.map((d, i) => {
    const seriesMax = d.max ?? max;
    const now = clamp(d.value, seriesMax);
    const percent = seriesMax > 0 && Number.isFinite(seriesMax) ? (now / seriesMax) * 100 : 0;
    return { d, now, seriesMax, percent, tone: d.tone ?? TONES[i % TONES.length]!, r: OUTER - i * STEP };
  });
  return (
    <div {...rest} className={classes} data-disabled={disabled ? 'true' : undefined}>
      <svg
        className="rgu-radial-bar-chart__svg"
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        role="img"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
      >
        {rows.map(({ r, percent, tone }, i) =>
          r > STROKE ? (
            <g key={i} className={`rgu-radial-bar-chart__ring rgu-radial-bar-chart__ring--${tone}`}>
              <circle className="rgu-radial-bar-chart__track" cx={CENTER} cy={CENTER} r={r} strokeWidth={STROKE} />
              <circle
                className="rgu-radial-bar-chart__arc"
                data-percent={percent}
                cx={CENTER}
                cy={CENTER}
                r={r}
                strokeWidth={STROKE}
                pathLength={100}
                strokeDasharray={`${percent} 100`}
                transform={`rotate(-90 ${CENTER} ${CENTER})`}
              />
            </g>
          ) : null,
        )}
      </svg>
      {showLegend && (
        <ul className="rgu-radial-bar-chart__legend">
          {rows.map(({ d, now, seriesMax, tone }, i) => (
            <li key={i} className={`rgu-radial-bar-chart__item rgu-radial-bar-chart__item--${tone}`}>
              <span className="rgu-radial-bar-chart__swatch" aria-hidden="true" />
              <span className="rgu-radial-bar-chart__label">{d.label}</span>
              <span className="rgu-radial-bar-chart__value">{formatValue(now, seriesMax)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
