import type { CSSProperties, HTMLAttributes } from 'react';

export type SpinnerProps = {
  /** Size of one side. A number is px; a string is used as a CSS value as is. If omitted, the theme default. */
  size?: number | string;
  /** Name for screen readers. Default "読み込み中" (Loading). */
  label?: string;
} & Omit<HTMLAttributes<HTMLSpanElement>, 'children'>;

/** Rotating loading indicator (an arc). The rotation speed and steps are decided by theme tokens. */
export function Spinner({ size, label = '読み込み中', className, style, ...rest }: SpinnerProps) {
  const classes = ['rgu-spinner', className].filter(Boolean).join(' ');
  const merged: CSSProperties | undefined =
    size === undefined ? style : { ...style, width: size, height: size };
  return (
    <span role="status" aria-label={label} {...rest} className={classes} style={merged}>
      <svg className="rgu-spinner__svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle className="rgu-spinner__track" cx="12" cy="12" r="9" fill="none" strokeWidth="4" />
        <circle
          className="rgu-spinner__arc"
          cx="12"
          cy="12"
          r="9"
          fill="none"
          strokeWidth="4"
          pathLength={100}
          strokeDasharray="25 75"
        />
      </svg>
    </span>
  );
}
