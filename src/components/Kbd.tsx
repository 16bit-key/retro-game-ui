import type { HTMLAttributes } from 'react';

export type KbdProps = HTMLAttributes<HTMLElement>;

/** Display of a keyboard key. A symbol in a small frame. */
export function Kbd({ className, ...rest }: KbdProps) {
  const classes = ['rgu-kbd', className].filter(Boolean).join(' ');
  return <kbd {...rest} className={classes} />;
}
