import type { HTMLAttributes, ReactNode } from 'react';

export type FooterProps = {
  /** Left area. */
  start?: ReactNode;
  /** Center area. */
  center?: ReactNode;
  /** Right area. */
  end?: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, 'children'>;

/** Band at the very bottom of the screen. Paired with AppBar (the border sides are flipped top/bottom). */
export function Footer({ start, center, end, className, ...rest }: FooterProps) {
  const classes = ['rgu-footer', className].filter(Boolean).join(' ');
  return (
    <footer {...rest} className={classes}>
      <div className="rgu-footer__start">{start}</div>
      <div className="rgu-footer__center">{center}</div>
      <div className="rgu-footer__end">{end}</div>
    </footer>
  );
}
