import type { HTMLAttributes, ReactNode } from 'react';

export interface WindowProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Optional title. When given, it is shown as a heading. */
  title?: ReactNode;
}

/** Thick-border window / panel. */
export function Window({ title, className, children, ...rest }: WindowProps) {
  const classes = ['rgu-window', className].filter(Boolean).join(' ');
  return (
    <section {...rest} className={classes}>
      {title !== undefined && title !== null && <h2 className="rgu-window__title">{title}</h2>}
      <div className="rgu-window__body">{children}</div>
    </section>
  );
}
