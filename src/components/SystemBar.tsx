import type { HTMLAttributes, ReactNode } from 'react';

export type SystemBarProps = {
  /** Left area (small text or symbols). */
  start?: ReactNode;
  /** Right area (small text or symbols). */
  end?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/** Thin info bar at the very top. Small text or symbols go on the left and right. */
export function SystemBar({ start, end, className, ...rest }: SystemBarProps) {
  const classes = ['rgu-systembar', className].filter(Boolean).join(' ');
  return (
    <div {...rest} className={classes}>
      <div className="rgu-systembar__start">{start}</div>
      <div className="rgu-systembar__end">{end}</div>
    </div>
  );
}
