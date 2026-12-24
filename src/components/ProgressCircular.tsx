import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export type ProgressCircularTone = 'normal' | 'warning' | 'danger';

export type ProgressCircularProps = {
  /** Current value. If omitted, indeterminate (spinning) mode. */
  value?: number;
  /** Maximum value. Default 100. */
  max?: number;
  tone?: ProgressCircularTone;
  /** If true, a half circle. */
  half?: boolean;
  /** Size of one side (width for a half circle). A number is px, a string is a CSS value. By default, the theme default. */
  size?: number | string;
  /** Thickness of the arc (relative to a drawing area of 100). Default 10. */
  thickness?: number;
  /** Center content. By default, the percentage (%) if showValue is true. */
  children?: ReactNode;
  /** Show the percentage (%) in the center. children takes precedence if present. Default false. */
  showValue?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

const FULL_PATH = 'M 50 5 A 45 45 0 1 1 49.99 5';
const HALF_PATH = 'M 5 50 A 45 45 0 0 1 95 50';

/** Circular progress. Drawn with an SVG arc, and can hold a value in the center. Has an indeterminate mode and a half-circle mode. */
export function ProgressCircular({
  value,
  max = 100,
  tone = 'normal',
  half = false,
  size,
  thickness = 10,
  children,
  showValue = false,
  className,
  style,
  ...rest
}: ProgressCircularProps) {
  const indeterminate = value === undefined;
  const valid = Number.isFinite(max) && max > 0;
  const now = !indeterminate && valid && Number.isFinite(value) ? Math.min(Math.max(value, 0), max) : 0;
  const percent = valid ? (now / max) * 100 : 0;
  const classes = [
    'rgu-progress-circular',
    `rgu-progress-circular--${tone}`,
    half && 'rgu-progress-circular--half',
    indeterminate && 'rgu-progress-circular--indeterminate',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const merged: CSSProperties | undefined = size === undefined ? style : { ...style, width: size };
  const path = half ? HALF_PATH : FULL_PATH;
  const center = children ?? (showValue && !indeterminate ? `${Math.round(percent)}%` : null);
  const aria = indeterminate
    ? {}
    : { 'aria-valuemin': 0, 'aria-valuemax': valid ? max : 0, 'aria-valuenow': now };
  return (
    <div {...aria} {...rest} role="progressbar" className={classes} style={merged}>
      <svg
        className="rgu-progress-circular__svg"
        viewBox={half ? '0 0 100 55' : '0 0 100 100'}
        aria-hidden="true"
        focusable="false"
      >
        <path className="rgu-progress-circular__track" d={path} fill="none" strokeWidth={thickness} pathLength={100} />
        <path
          className="rgu-progress-circular__fill"
          d={path}
          fill="none"
          strokeWidth={thickness}
          pathLength={100}
          strokeDasharray={indeterminate ? '30 70' : `${percent} 100`}
        />
      </svg>
      {center !== null && center !== undefined && center !== false && (
        <span className="rgu-progress-circular__value">{center}</span>
      )}
    </div>
  );
}
