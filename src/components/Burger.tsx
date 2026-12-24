import { useState } from 'react';
import type { ButtonHTMLAttributes } from 'react';

export type BurgerProps = {
  /** Whether it is open (controlled). */
  open?: boolean;
  /** Initial state (uncontrolled). */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>;

/** Open/close toggle button. Three lines when closed; the lines turn into an × when open (CSS). */
export function Burger({ open, defaultOpen = false, onOpenChange, onClick, className, type = 'button', ...rest }: BurgerProps) {
  const [inner, setInner] = useState(defaultOpen);
  const controlled = open !== undefined;
  const isOpen = controlled ? open : inner;
  const classes = ['rgu-burger', className].filter(Boolean).join(' ');
  return (
    <button
      {...rest}
      type={type}
      aria-expanded={isOpen}
      data-open={isOpen ? '' : undefined}
      className={classes}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (!controlled) setInner(!isOpen);
        onOpenChange?.(!isOpen);
      }}
    >
      <span aria-hidden="true" className="rgu-burger__bar" />
      <span aria-hidden="true" className="rgu-burger__bar" />
      <span aria-hidden="true" className="rgu-burger__bar" />
    </button>
  );
}
