import type { HTMLAttributes } from 'react';

export type ScrollAreaProps = {
  /** Accessible name of the region. */
  label?: string;
} & HTMLAttributes<HTMLDivElement>;

/** Vertically scrolling area with a scrollbar matched to the theme. The height is specified by the consumer via style. */
export function ScrollArea({ label, className, tabIndex = 0, children, ...rest }: ScrollAreaProps) {
  const classes = ['rgu-scrollarea', className].filter(Boolean).join(' ');
  return (
    <div {...rest} role="region" aria-label={label} tabIndex={tabIndex} className={classes}>
      {children}
    </div>
  );
}
