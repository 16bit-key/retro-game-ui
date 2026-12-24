import type { HTMLAttributes } from 'react';

export type HistogramTone = 'normal' | 'warning' | 'danger';

export type HistogramSeries = {
  /** Series name. Used for the title of each bin. */
  name?: string;
  /** Count per bin. */
  values: number[];
  tone?: HistogramTone;
};

export type HistogramProps = {
  /** Bin values for a single series. If given together with series, series takes precedence. */
  values?: number[];
  /** Multiple series (overlaid). */
  series?: HistogramSeries[];
  /** Maximum of the vertical axis. By default, the maximum across all series. */
  max?: number;
  /** Tone of the single series (values). Default normal. */
  tone?: HistogramTone;
  /** Label of each bin (used for the title). */
  binLabels?: string[];
  /** Accessible name. */
  label: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

const safe = (n: number | undefined) => (n !== undefined && Number.isFinite(n) && n > 0 ? n : 0);

/** Distribution histogram (a static display component that shows counts by bar height). */
export function Histogram({
  values,
  series,
  max,
  tone = 'normal',
  binLabels,
  label,
  className,
  ...rest
}: HistogramProps) {
  const list: HistogramSeries[] = series ?? (values ? [{ values, tone }] : []);
  const bins = list.reduce((m, s) => Math.max(m, s.values.length), 0);
  const peak = list.reduce((m, s) => Math.max(m, ...s.values.map(safe)), 0);
  const top = max !== undefined && Number.isFinite(max) && max > 0 ? max : peak;
  const classes = ['rgu-histogram', className].filter(Boolean).join(' ');
  return (
    <div {...rest} role="img" aria-label={label} className={classes}>
      {Array.from({ length: bins }, (_, i) => {
        const parts = [
          binLabels?.[i],
          ...list.map((s) => (s.name ? `${s.name}: ${safe(s.values[i])}` : String(safe(s.values[i])))),
        ].filter((t) => t !== undefined && t !== '');
        return (
          <div key={i} className="rgu-histogram__bin" title={parts.join(' / ')}>
            {list.map((s, k) => {
              const percent = top > 0 ? Math.min(safe(s.values[i]) / top, 1) * 100 : 0;
              return (
                <div
                  key={k}
                  className={`rgu-histogram__bar rgu-histogram__bar--${s.tone ?? 'normal'}`}
                  style={{ height: `${percent}%` }}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
