import { useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';

export type SegmentedOption = { value: string; label: ReactNode; disabled?: boolean };

export type SegmentedProps = {
  options: SegmentedOption[];
  /** When given, controlled mode (the consumer owns the selection). */
  value?: string;
  /** Initial selection in uncontrolled mode. */
  defaultValue?: string;
  /** Called when the selection changes (click, arrow keys). */
  onValueChange?: (value: string) => void;
  /** Disable the whole component. */
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>;

/** Value picker that chooses one from a row of segments (role=radiogroup). The selected one is shown with border and background color. Arrow keys move and select (wraps at the ends). */
export function Segmented({
  options,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  className,
  onKeyDown,
  ...rest
}: SegmentedProps) {
  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const groupRef = useRef<HTMLDivElement>(null);
  const classes = ['rgu-segmented', className].filter(Boolean).join(' ');

  const enabled = (option: SegmentedOption | undefined): option is SegmentedOption =>
    !!option && !option.disabled && !disabled;
  const requested = value !== undefined ? value : inner;
  // When the selection is unset, missing, or disabled, make the first enabled item the Tab entry point.
  const checked = options.find((o) => o.value === requested);
  const tabStop = enabled(checked) ? checked : options.find(enabled);

  const select = (index: number) => {
    const option = options[index];
    if (!enabled(option)) return;
    if (option.value !== requested) {
      if (value === undefined) setInner(option.value);
      onValueChange?.(option.value);
    }
    groupRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[index]?.focus();
  };

  const move = (step: 1 | -1) => {
    const from = options.findIndex((o) => o.value === tabStop?.value);
    if (from === -1) return;
    for (let k = 1; k < options.length; k += 1) {
      const index = (from + step * k + options.length * k) % options.length;
      if (enabled(options[index])) {
        select(index);
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        event.preventDefault();
        move(1);
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        event.preventDefault();
        move(-1);
        break;
    }
  };

  return (
    <div
      {...rest}
      ref={groupRef}
      role="radiogroup"
      aria-disabled={disabled ? true : undefined}
      className={classes}
      onKeyDown={handleKeyDown}
    >
      {options.map((option, index) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          className="rgu-segmented__item"
          aria-checked={option.value === requested}
          disabled={disabled || option.disabled}
          tabIndex={option === tabStop ? 0 : -1}
          onClick={() => select(index)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
