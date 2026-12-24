import { useCallback, useEffect, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type ScrollerProps = {
  /** Accessible name of the area. */
  label?: string;
  prevLabel?: string;
  nextLabel?: string;
  /** Scroll amount per step (as a ratio of the visible width. Default 0.8). */
  pageRatio?: number;
  children?: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

/** Horizontally scrolling area with buttons that step backward and forward. The button on the side that has reached the end becomes unpressable. */
export function Scroller({
  label,
  prevLabel = '前へ',
  nextLabel = '次へ',
  pageRatio = 0.8,
  className,
  children,
  ...rest
}: ScrollerProps) {
  const viewRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  const classes = ['rgu-scroller', className].filter(Boolean).join(' ');

  const measure = useCallback(() => {
    const el = viewRef.current;
    if (!el) return;
    const start = el.scrollLeft <= 0;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
    setEdge((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure, children]);

  const page = (direction: 1 | -1) => {
    const el = viewRef.current;
    if (!el) return;
    const amount = direction * el.clientWidth * pageRatio;
    if (typeof el.scrollBy === 'function') el.scrollBy({ left: amount, behavior: 'smooth' });
    else el.scrollLeft += amount;
    measure();
  };

  return (
    <div {...rest} className={classes}>
      <button
        type="button"
        className="rgu-button rgu-scroller__button"
        aria-label={prevLabel}
        disabled={edge.start}
        onClick={() => page(-1)}
      >
        ◀
      </button>
      <div ref={viewRef} className="rgu-scroller__view" role="region" aria-label={label} tabIndex={0} onScroll={measure}>
        <div className="rgu-scroller__track">{children}</div>
      </div>
      <button
        type="button"
        className="rgu-button rgu-scroller__button"
        aria-label={nextLabel}
        disabled={edge.end}
        onClick={() => page(1)}
      >
        ▶
      </button>
    </div>
  );
}
