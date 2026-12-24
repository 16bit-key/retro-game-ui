import type { ButtonHTMLAttributes } from 'react';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

/** Command-select style button. Shows a cursor-like symbol on hover via CSS. */
export function Button({ className, type = 'button', ...rest }: ButtonProps) {
  const classes = ['rgu-button', className].filter(Boolean).join(' ');
  return <button {...rest} type={type} className={classes} />;
}
