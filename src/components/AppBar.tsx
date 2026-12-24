import type { HTMLAttributes, ReactNode } from 'react';

export type AppBarProps = {
  /** Left area (title, back action, etc.). */
  start?: ReactNode;
  /** Center area. */
  center?: ReactNode;
  /** Right area (action row, etc.). */
  end?: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, 'children'>;

/** Bar at the very top of the screen (thick border, double border). Any content can go in the left, center and right areas. */
export function AppBar({ start, center, end, className, ...rest }: AppBarProps) {
  const classes = ['rgu-appbar', className].filter(Boolean).join(' ');
  return (
    <header {...rest} className={classes}>
      <div className="rgu-appbar__start">{start}</div>
      <div className="rgu-appbar__center">{center}</div>
      <div className="rgu-appbar__end">{end}</div>
    </header>
  );
}
