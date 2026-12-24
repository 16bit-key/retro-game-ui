import type { HTMLAttributes } from 'react';

export type BadgeTone = 'normal' | 'accent' | 'success' | 'warning' | 'danger';

export type BadgeProps = {
  tone?: BadgeTone;
} & HTMLAttributes<HTMLSpanElement>;

/** Small status label. */
export function Badge({ tone = 'normal', className, children, ...rest }: BadgeProps) {
  const classes = ['rgu-badge', `rgu-badge--${tone}`, className].filter(Boolean).join(' ');
  return (
    <span {...rest} className={classes}>
      {children}
    </span>
  );
}
