import { useEffect, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type CarouselProps = {
  /** Content to page through (one item per slide). */
  items: ReactNode[];
  /** Position being shown (0-based). When given, controlled mode. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Kind of position indicator. Default is dots. */
  indicator?: 'dots' | 'numbers';
  /** If true, wraps from one end to the other. By default it stops at the ends. */
  loop?: boolean;
  /** Auto-advance interval (milliseconds). By default there is no auto-advance. Pauses while hovered or focused. */
  autoPlayMs?: number;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'>;

/** Paged display of content. Has previous/next buttons and a position indicator (dots or numbers). Auto-advance happens only when autoPlayMs is passed. */
export function Carousel({
  items,
  index,
  defaultIndex = 0,
  onIndexChange,
  indicator = 'dots',
  loop = false,
  autoPlayMs,
  className,
  ...rest
}: CarouselProps) {
  const [inner, setInner] = useState(defaultIndex);
  const [paused, setPaused] = useState(false);
  const classes = ['rgu-carousel', className].filter(Boolean).join(' ');
  const count = items.length;
  const requested = index !== undefined ? index : inner;
  const current = count === 0 ? 0 : Math.min(Math.max(requested, 0), count - 1);

  const go = (next: number) => {
    if (count === 0) return;
    const target = loop ? (next + count) % count : Math.min(Math.max(next, 0), count - 1);
    if (target === current) return;
    if (index === undefined) setInner(target);
    onIndexChange?.(target);
  };

  // Always use the latest go and position from the timer.
  const latest = useRef({ go, current });
  latest.current = { go, current };
  useEffect(() => {
    if (!autoPlayMs || autoPlayMs <= 0 || paused || count < 2) return;
    const id = setInterval(() => {
      const { go: goNow, current: now } = latest.current;
      // Auto-advance returns to the first slide after reaching the end.
      goNow(now + 1 >= count ? 0 : now + 1);
    }, autoPlayMs);
    return () => clearInterval(id);
  }, [autoPlayMs, paused, count]);

  return (
    <div
      {...rest}
      role="group"
      aria-roledescription="carousel"
      className={classes}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="rgu-carousel__stage" aria-live={autoPlayMs && !paused ? 'off' : 'polite'}>
        {items.map((item, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${count}`}
            hidden={i !== current}
            className="rgu-carousel__slide"
          >
            {item}
          </div>
        ))}
      </div>
      <div className="rgu-carousel__controls">
        <button
          type="button"
          className="rgu-carousel__prev"
          aria-label="前へ"
          disabled={!loop && current <= 0}
          onClick={() => go(current - 1)}
        />
        {indicator === 'dots' ? (
          <div className="rgu-carousel__dots">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                className="rgu-carousel__dot"
                aria-label={`${i + 1} 枚目へ`}
                aria-current={i === current ? 'true' : undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>
        ) : (
          <span className="rgu-carousel__count">
            {count === 0 ? 0 : current + 1} / {count}
          </span>
        )}
        <button
          type="button"
          className="rgu-carousel__next"
          aria-label="次へ"
          disabled={!loop && current >= count - 1}
          onClick={() => go(current + 1)}
        />
      </div>
    </div>
  );
}
