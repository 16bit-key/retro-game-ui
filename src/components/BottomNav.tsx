import { useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type BottomNavItem = {
  value: string;
  label: ReactNode;
  /** Symbol (about one character). */
  icon?: ReactNode;
  /** Decoration overlaid on the symbol (Badge, etc.). */
  badge?: ReactNode;
  disabled?: boolean;
};

export type BottomNavProps = {
  items: BottomNavItem[];
  /** When given, controlled mode (the consumer owns the current location). */
  value?: string;
  /** Initial current location in uncontrolled mode. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** When true, fixes it to the bottom edge of the screen. */
  fixed?: boolean;
  /** Name of the navigation (aria-label). */
  label: string;
} & Omit<HTMLAttributes<HTMLElement>, 'defaultValue'>;

/** Navigation at the bottom of the screen. The current location is expressed with aria-current. */
export function BottomNav({
  items,
  value,
  defaultValue,
  onValueChange,
  fixed = false,
  label,
  className,
  ...rest
}: BottomNavProps) {
  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const current = value !== undefined ? value : inner;
  const classes = ['rgu-bottomnav', fixed && 'rgu-bottomnav--fixed', className].filter(Boolean).join(' ');

  const select = (next: string) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  return (
    <nav {...rest} aria-label={label} className={classes}>
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          className="rgu-bottomnav__item"
          aria-current={item.value === current ? 'page' : undefined}
          disabled={item.disabled}
          onClick={() => select(item.value)}
        >
          <span className="rgu-bottomnav__icon">
            {item.icon !== undefined && <span aria-hidden="true">{item.icon}</span>}
            {item.badge !== undefined && <span className="rgu-bottomnav__badge">{item.badge}</span>}
          </span>
          <span className="rgu-bottomnav__label">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
