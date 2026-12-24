import { useState } from 'react';
import type { HTMLAttributes, KeyboardEvent } from 'react';

export type RatingProps = {
  /** When given, controlled mode (integer from 0 to max). */
  value?: number;
  /** Initial value in uncontrolled mode. */
  defaultValue?: number;
  /** Called when the level changes (click, key operation). */
  onValueChange?: (value: number) => void;
  /** Number of levels (default 5). */
  max?: number;
  /** Read-only (display only. It can receive focus but cannot be changed). */
  readOnly?: boolean;
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'children'>;

/** Level rating with symbol characters. The symbol and color come from theme tokens (--rgu-rating-*). Hover shows a preview, and arrow keys and Home/End operate it. */
export function Rating({
  value,
  defaultValue = 0,
  onValueChange,
  max = 5,
  readOnly = false,
  disabled = false,
  className,
  onKeyDown,
  onMouseLeave,
  ...rest
}: RatingProps) {
  const [inner, setInner] = useState(defaultValue);
  const [hover, setHover] = useState<number | null>(null);
  const clamp = (n: number) => Math.min(max, Math.max(0, Math.round(n)));
  const current = clamp(value !== undefined ? value : inner);
  const interactive = !readOnly && !disabled;
  const shown = interactive && hover !== null ? hover : current;
  const classes = ['rgu-rating', className].filter(Boolean).join(' ');

  const change = (next: number) => {
    const n = clamp(next);
    if (n === current) return;
    if (value === undefined) setInner(n);
    onValueChange?.(n);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !interactive) return;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        event.preventDefault();
        change(current + 1);
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        event.preventDefault();
        change(current - 1);
        break;
      case 'Home':
        event.preventDefault();
        change(0);
        break;
      case 'End':
        event.preventDefault();
        change(max);
        break;
    }
  };

  return (
    <div
      {...rest}
      role="slider"
      className={classes}
      tabIndex={disabled ? -1 : 0}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={current}
      aria-valuetext={`${current}／${max}`}
      aria-readonly={readOnly ? true : undefined}
      aria-disabled={disabled ? true : undefined}
      data-readonly={readOnly ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      onKeyDown={handleKeyDown}
      onMouseLeave={(event) => {
        onMouseLeave?.(event);
        setHover(null);
      }}
    >
      {Array.from({ length: max }, (_, i) => {
        const step = i + 1;
        return (
          <span
            key={step}
            className="rgu-rating__item"
            data-filled={step <= shown ? 'true' : 'false'}
            data-hover={interactive && hover !== null && step <= hover ? 'true' : undefined}
            onMouseEnter={interactive ? () => setHover(step) : undefined}
            onClick={interactive ? () => change(step) : undefined}
          />
        );
      })}
    </div>
  );
}
