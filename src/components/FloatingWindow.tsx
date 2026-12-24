import { useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, PointerEvent, ReactNode } from 'react';

export type FloatingPosition = { x: number; y: number };

export type FloatingWindowProps = {
  /** Heading. Grab it to move the window. */
  title: ReactNode;
  /** When given, controlled mode (position from the top-left of the parent element). */
  position?: FloatingPosition;
  /** Initial position in uncontrolled mode. */
  defaultPosition?: FloatingPosition;
  onPositionChange?: (position: FloatingPosition) => void;
  /** Distance moved per arrow-key press while the heading is focused. */
  keyStep?: number;
} & Omit<HTMLAttributes<HTMLElement>, 'title'>;

/** Floating window that can be moved by grabbing its heading. Uses the same style as Window (rgu-window) inside. Overlaps relative to the parent element. */
export function FloatingWindow({
  title,
  position,
  defaultPosition = { x: 0, y: 0 },
  onPositionChange,
  keyStep = 10,
  className,
  style,
  children,
  ...rest
}: FloatingWindowProps) {
  const [inner, setInner] = useState(defaultPosition);
  const current = position ?? inner;
  const dragRef = useRef<{ dx: number; dy: number } | null>(null);
  const classes = ['rgu-window', 'rgu-floating-window', className].filter(Boolean).join(' ');

  const move = (next: FloatingPosition) => {
    const clamped = { x: Math.max(0, next.x), y: Math.max(0, next.y) };
    if (position === undefined) setInner(clamped);
    onPositionChange?.(clamped);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-keyStep, 0],
      ArrowRight: [keyStep, 0],
      ArrowUp: [0, -keyStep],
      ArrowDown: [0, keyStep],
    };
    const d = delta[event.key];
    if (!d) return;
    event.preventDefault();
    move({ x: current.x + d[0], y: current.y + d[1] });
  };

  return (
    <section {...rest} className={classes} style={{ ...style, left: current.x, top: current.y }}>
      <h2
        className="rgu-window__title rgu-floating-window__handle"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={(event: PointerEvent<HTMLElement>) => {
          if (event.button !== 0) return;
          dragRef.current = { dx: event.clientX - current.x, dy: event.clientY - current.y };
          event.currentTarget.setPointerCapture?.(event.pointerId);
          event.preventDefault();
        }}
        onPointerMove={(event: PointerEvent<HTMLElement>) => {
          const drag = dragRef.current;
          if (drag) move({ x: event.clientX - drag.dx, y: event.clientY - drag.dy });
        }}
        onPointerUp={(event: PointerEvent<HTMLElement>) => {
          dragRef.current = null;
          event.currentTarget.releasePointerCapture?.(event.pointerId);
        }}
        onPointerCancel={() => {
          dragRef.current = null;
        }}
      >
        {title}
      </h2>
      <div className="rgu-window__body">{children}</div>
    </section>
  );
}
