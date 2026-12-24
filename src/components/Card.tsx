import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Heading area. When given, it is shown at the top with a divider. */
  header?: ReactNode;
  /** Media area (images, etc.). Spreads to fill the frame. */
  media?: ReactNode;
  /** Actions area (buttons, etc.). When given, it is shown at the bottom with a divider. */
  actions?: ReactNode;
}

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** Card with heading, media, body and actions areas. */
export function Card({ header, media, actions, className, children, ...rest }: CardProps) {
  const classes = ['rgu-card', className].filter(Boolean).join(' ');
  return (
    <article {...rest} className={classes}>
      {has(header) && <div className="rgu-card__header">{header}</div>}
      {has(media) && <div className="rgu-card__media">{media}</div>}
      {has(children) && <div className="rgu-card__body">{children}</div>}
      {has(actions) && <div className="rgu-card__actions">{actions}</div>}
    </article>
  );
}
