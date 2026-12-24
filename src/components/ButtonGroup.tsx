import { useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';

export type ButtonGroupItem = { value: string; label: ReactNode; disabled?: boolean };

export type ButtonGroupProps = {
  items: ButtonGroupItem[];
  /** Called when an item is pressed (when not selectable). */
  onItemClick?: (value: string) => void;
  /** When true, selectable mode where one is chosen (buttons with aria-pressed). */
  selectable?: boolean;
  /** Selected value in selectable mode. When given, controlled mode. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>;

/** Connected button display. Only the two ends are rounded (the theme's corner rounding). In selectable mode, one stays in the pressed state while keeping the button look. */
export function ButtonGroup({
  items,
  onItemClick,
  selectable = false,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  className,
  onKeyDown,
  ...rest
}: ButtonGroupProps) {
  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const groupRef = useRef<HTMLDivElement>(null);
  const classes = ['rgu-button-group', className].filter(Boolean).join(' ');
  const current = value !== undefined ? value : inner;

  const press = (item: ButtonGroupItem) => {
    if (!selectable) {
      onItemClick?.(item.value);
      return;
    }
    if (item.value === current) return;
    if (value === undefined) setInner(item.value);
    onValueChange?.(item.value);
  };

  // Left / right keys move focus between buttons (pressing is Enter / Space).
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    const buttons = [...(groupRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = buttons[at + step];
    if (at !== -1 && next) {
      event.preventDefault();
      next.focus();
    }
  };

  return (
    <div
      {...rest}
      ref={groupRef}
      role="group"
      aria-disabled={disabled ? true : undefined}
      className={classes}
      onKeyDown={handleKeyDown}
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          className="rgu-button-group__item"
          aria-pressed={selectable ? item.value === current : undefined}
          disabled={disabled || item.disabled}
          onClick={() => press(item)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
