import { useId, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';

export type MenuItem = { value: string; label: ReactNode; disabled?: boolean };

export type MenuProps = {
  items: MenuItem[];
  /** When given, controlled mode (the consumer owns the selection). */
  value?: string;
  /** Initial selection in uncontrolled mode. */
  defaultValue?: string;
  /** Called when the selection moves (arrow keys, click). */
  onValueChange?: (value: string) => void;
  /** Called on commit (Enter / Space, click). */
  onSelect?: (value: string) => void;
} & Omit<HTMLAttributes<HTMLUListElement>, 'onSelect' | 'defaultValue'>;

/** List / menu with a cursor. Shows a cursor-like symbol on the selected item. */
export function Menu({
  items,
  value,
  defaultValue,
  onValueChange,
  onSelect,
  className,
  onKeyDown,
  tabIndex = 0,
  ...rest
}: MenuProps) {
  const baseId = useId();
  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const current = value !== undefined ? value : inner;
  const classes = ['rgu-menu', className].filter(Boolean).join(' ');

  const change = (next: string) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  // Skip disabled items. Stop at the ends (no wrapping).
  const move = (step: 1 | -1) => {
    const from = items.findIndex((item) => item.value === current);
    const start = from === -1 ? (step === 1 ? 0 : items.length - 1) : from + step;
    for (let i = start; i >= 0 && i < items.length; i += step) {
      const item = items[i];
      if (item && !item.disabled) {
        if (item.value !== current) change(item.value);
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const item = items.find((it) => it.value === current);
      if (item && !item.disabled) onSelect?.(item.value);
    }
  };

  const activeIndex = items.findIndex((item) => item.value === current);

  return (
    <ul
      {...rest}
      role="listbox"
      tabIndex={tabIndex}
      aria-activedescendant={activeIndex >= 0 ? `${baseId}-${activeIndex}` : undefined}
      className={classes}
      onKeyDown={handleKeyDown}
    >
      {items.map((item, index) => (
        <li
          key={item.value}
          id={`${baseId}-${index}`}
          role="option"
          aria-selected={item.value === current}
          aria-disabled={item.disabled ? true : undefined}
          className="rgu-menu__item"
          onClick={() => {
            if (item.disabled) return;
            change(item.value);
            onSelect?.(item.value);
          }}
        >
          {item.label}
        </li>
      ))}
    </ul>
  );
}
