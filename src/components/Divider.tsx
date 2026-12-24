import type { HTMLAttributes, ReactNode } from 'react';

export type DividerProps = {
  /** Orientation. A vertical divider goes between items laid out horizontally. */
  orientation?: 'horizontal' | 'vertical';
  /** Label placed at the center of the line when horizontal. */
  children?: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

/** Divider line (role=separator). When horizontal, a label can be placed in the center. */
export function Divider({ orientation = 'horizontal', className, children, ...rest }: DividerProps) {
  const labelled = orientation === 'horizontal' && children != null && children !== false && children !== '';
  const classes = ['rgu-divider', `rgu-divider--${orientation}`, labelled ? 'rgu-divider--labelled' : null, className]
    .filter(Boolean)
    .join(' ');
  return (
    <div {...rest} role="separator" aria-orientation={orientation} className={classes}>
      {labelled ? <span className="rgu-divider__label">{children}</span> : null}
    </div>
  );
}
