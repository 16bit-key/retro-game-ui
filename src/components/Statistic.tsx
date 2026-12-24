import type { HTMLAttributes, ReactNode } from 'react';

export type StatisticTrend = 'up' | 'down' | 'flat';

export type StatisticProps = {
  /** Heading of the metric. */
  label: ReactNode;
  value: number | string;
  /** Value formatter. If omitted, the value is shown as is. */
  format?: (value: number | string) => ReactNode;
  /** Direction of change. Shown with a symbol (▲▼－) and a status color. */
  trend?: StatisticTrend;
  /** Supplementary text such as the amount of change (e.g. "+12"). */
  delta?: ReactNode;
  /** When true, inverts the meaning of the colors (for metrics where lower is better). */
  invertTone?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

const SYMBOL: Record<StatisticTrend, string> = { up: '▲', down: '▼', flat: '－' };
const TREND_TEXT: Record<StatisticTrend, string> = { up: '増加', down: '減少', flat: '変化なし' };

function toneOf(trend: StatisticTrend, invert: boolean) {
  if (trend === 'flat') return 'flat';
  const good = (trend === 'up') !== invert;
  return good ? 'good' : 'bad';
}

/** Metric heading + large value + change indicator. */
export function Statistic({ label, value, format, trend, delta, invertTone = false, className, ...rest }: StatisticProps) {
  const classes = ['rgu-statistic', className].filter(Boolean).join(' ');
  const hasDelta = delta !== undefined && delta !== null && delta !== false && delta !== '';
  return (
    <div {...rest} className={classes}>
      <div className="rgu-statistic__label">{label}</div>
      <div className="rgu-statistic__row">
        <span className="rgu-statistic__value">{format ? format(value) : value}</span>
        {(trend || hasDelta) && (
          <span className="rgu-statistic__trend" data-trend={trend} data-tone={trend ? toneOf(trend, invertTone) : 'flat'}>
            {trend && (
              <>
                <span aria-hidden="true">{SYMBOL[trend]}</span>
                <span className="rgu-statistic__sr">{TREND_TEXT[trend]}</span>
              </>
            )}
            {hasDelta && <span className="rgu-statistic__delta">{delta}</span>}
          </span>
        )}
      </div>
    </div>
  );
}
