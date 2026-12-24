import { useId } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type GaugeTone = 'normal' | 'warning' | 'danger';

export type GaugeProps = {
  value: number;
  /** Maximum value. Default 100. At 0 or below the ratio is treated as 0 (aria-valuemax is also 0). */
  max?: number;
  tone?: GaugeTone;
  /** When given, shown to the left of the bar and also tied in as the accessible name. */
  label?: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

/** Remaining-amount bar. */
export function Gauge({ value, max = 100, tone = 'normal', label, className, ...rest }: GaugeProps) {
  const labelId = useId();
  const valid = Number.isFinite(max) && max > 0;
  const now = valid && Number.isFinite(value) ? Math.min(Math.max(value, 0), max) : 0;
  const percent = valid ? (now / max) * 100 : 0;
  const hasLabel = label !== undefined && label !== null;
  const classes = ['rgu-gauge', `rgu-gauge--${tone}`, className].filter(Boolean).join(' ');
  return (
    <div
      {...rest}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={valid ? max : 0}
      aria-valuenow={now}
      aria-labelledby={hasLabel ? labelId : undefined}
      className={classes}
    >
      {hasLabel && (
        <span id={labelId} className="rgu-gauge__label">
          {label}
        </span>
      )}
      <div className="rgu-gauge__track">
        <div className="rgu-gauge__fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
