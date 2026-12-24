import { useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, PointerEvent, ReactNode } from 'react';

export type SplitterProps = {
  /** Leading pane. */
  first: ReactNode;
  /** Trailing pane. */
  second: ReactNode;
  /** 'horizontal' places them side by side (the divider is a vertical line), 'vertical' stacks them (the divider is a horizontal line). */
  orientation?: 'horizontal' | 'vertical';
  /** When given, controlled mode. The share (%) taken by the leading pane. */
  value?: number;
  /** Initial value in uncontrolled mode (%). */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Minimum and maximum of the leading pane (%). */
  min?: number;
  max?: number;
  /** Step per arrow-key press (%). */
  step?: number;
  /** Accessible name of the divider. */
  separatorLabel?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue' | 'onChange'>;

/** Changes the split ratio by dragging (or keyboard operation) the divider between two panes. */
export function Splitter({
  first,
  second,
  orientation = 'horizontal',
  value,
  defaultValue = 50,
  onValueChange,
  min = 10,
  max = 90,
  step = 5,
  separatorLabel = '領域の境目',
  className,
  ...rest
}: SplitterProps) {
  const [inner, setInner] = useState(defaultValue);
  const rootRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const current = clamp(value !== undefined ? value : inner);
  const horizontal = orientation === 'horizontal';
  const classes = ['rgu-splitter', `rgu-splitter--${orientation}`, className].filter(Boolean).join(' ');

  const change = (raw: number) => {
    const next = clamp(raw);
    if (next === current) return;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const fromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const size = horizontal ? rect.width : rect.height;
    if (size <= 0) return;
    const pos = horizontal ? event.clientX - rect.left : event.clientY - rect.top;
    change((pos / size) * 100);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const dec = horizontal ? 'ArrowLeft' : 'ArrowUp';
    const inc = horizontal ? 'ArrowRight' : 'ArrowDown';
    let next: number | undefined;
    if (event.key === dec) next = current - step;
    else if (event.key === inc) next = current + step;
    else if (event.key === 'Home') next = min;
    else if (event.key === 'End') next = max;
    if (next === undefined) return;
    event.preventDefault();
    change(next);
  };

  return (
    <div {...rest} ref={rootRef} className={classes}>
      <div className="rgu-splitter__pane" style={{ flex: `0 0 ${current}%` }}>
        {first}
      </div>
      <div
        role="separator"
        tabIndex={0}
        aria-label={separatorLabel}
        aria-orientation={horizontal ? 'vertical' : 'horizontal'}
        aria-valuenow={current}
        aria-valuemin={min}
        aria-valuemax={max}
        className="rgu-splitter__handle"
        onKeyDown={handleKeyDown}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          draggingRef.current = true;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          event.preventDefault();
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
      />
      <div className="rgu-splitter__pane rgu-splitter__pane--rest">{second}</div>
    </div>
  );
}
