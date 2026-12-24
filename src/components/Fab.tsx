import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

/** Fixed position at a screen corner. none does not fix it and shows it where it is placed. */
export type FabPosition = 'none' | 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

export type FabProps = {
  /** Name of the button (aria-label). Required because the content is a symbol character. */
  label: string;
  /** Fixed position. Default is none. */
  position?: FabPosition;
  /** Symbol character. */
  children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'children'>;

/** Floating action button. */
export const Fab = forwardRef<HTMLButtonElement, FabProps>(function Fab(
  { label, position = 'none', className, type = 'button', children, ...rest },
  ref,
) {
  const classes = ['rgu-fab', position !== 'none' && `rgu-fab--${position}`, className].filter(Boolean).join(' ');
  return (
    <button {...rest} ref={ref} type={type} aria-label={label} className={classes}>
      <span aria-hidden="true">{children}</span>
    </button>
  );
});
