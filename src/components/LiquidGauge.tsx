import { useId } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type LiquidGaugeTone = 'normal' | 'warning' | 'danger';

export type LiquidGaugeProps = {
  value: number;
  /** Maximum value. Default 100. At 0 or below the ratio is treated as 0 (aria-valuemax is also 0). */
  max?: number;
  tone?: LiquidGaugeTone;
  /** When given, shown below the container and also tied in as the accessible name. */
  label?: ReactNode;
  /** Whether to show the percentage (%) in the center of the container. Default true. */
  showValue?: boolean;
} & HTMLAttributes<HTMLDivElement>;

/** Ratio display where liquid fills a container. The wave surface is a flowing row of dots. */
export function LiquidGauge({
  value,
  max = 100,
  tone = 'normal',
  label,
  showValue = true,
  className,
  ...rest
}: LiquidGaugeProps) {
  const labelId = useId();
  const valid = Number.isFinite(max) && max > 0;
  const now = valid && Number.isFinite(value) ? Math.min(Math.max(value, 0), max) : 0;
  const percent = valid ? (now / max) * 100 : 0;
  const hasLabel = label !== undefined && label !== null;
  const classes = ['rgu-liquid', `rgu-liquid--${tone}`, className].filter(Boolean).join(' ');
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
      <div className="rgu-liquid__vessel">
        <div className="rgu-liquid__fill" style={{ height: `${percent}%` }} />
        {showValue && (
          <span className="rgu-liquid__value" aria-hidden="true">
            {`${Math.round(percent)}%`}
          </span>
        )}
      </div>
      {hasLabel && (
        <span id={labelId} className="rgu-liquid__label">
          {label}
        </span>
      )}
    </div>
  );
}
