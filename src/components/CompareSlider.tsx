import { useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, PointerEvent, ReactNode } from 'react';

export type CompareSliderProps = {
  /** Content visible to the left of the divider (an image or any content). */
  before: ReactNode;
  /** Content visible to the right of the divider. */
  after: ReactNode;
  /** When set, controlled mode. Position of the divider (0–100 %). */
  value?: number;
  /** Initial value in uncontrolled mode. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Increment/decrement per arrow-key press (%). */
  step?: number;
  /** Accessible name of the divider. */
  handleLabel?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue' | 'onChange'>;

/** Overlays two pieces of content and compares before/after by moving the divider with a drag (or arrow keys). */
export function CompareSlider({
  before,
  after,
  value,
  defaultValue = 50,
  onValueChange,
  step = 5,
  handleLabel = '比較の境目',
  className,
  ...rest
}: CompareSliderProps) {
  const [inner, setInner] = useState(defaultValue);
  const rootRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const clamp = (n: number) => Math.min(100, Math.max(0, n));
  const current = clamp(value !== undefined ? value : inner);
  const classes = ['rgu-compare-slider', className].filter(Boolean).join(' ');

  const change = (raw: number) => {
    const next = clamp(raw);
    if (next === current) return;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const fromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    change(((event.clientX - rect.left) / rect.width) * 100);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number | undefined;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = current - step;
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = current + step;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = 100;
    if (next === undefined) return;
    event.preventDefault();
    change(next);
  };

  return (
    <div
      {...rest}
      ref={rootRef}
      className={classes}
      onMouseDown={(event) => {
        // In real browsers, the default action of mousedown moves focus to the body,
        // stealing the focus given to the handle on pointerdown, so it is prevented.
        event.preventDefault();
        rest.onMouseDown?.(event);
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        draggingRef.current = true;
        handleRef.current?.focus({ preventScroll: true });
        event.currentTarget.setPointerCapture?.(event.pointerId);
        fromPointer(event);
      }}
      onPointerMove={(event) => {
        if (draggingRef.current) fromPointer(event);
      }}
      onPointerUp={(event) => {
        draggingRef.current = false;
        event.currentTarget.releasePointerCapture?.(event.pointerId);
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
    >
      <div className="rgu-compare-slider__layer rgu-compare-slider__after">{after}</div>
      <div
        className="rgu-compare-slider__layer rgu-compare-slider__before"
        style={{ clipPath: `inset(0 ${100 - current}% 0 0)` }}
      >
        {before}
      </div>
      <div
        ref={handleRef}
        role="slider"
        tabIndex={0}
        aria-label={handleLabel}
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={current}
        className="rgu-compare-slider__handle"
        style={{ left: `${current}%` }}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
}
