import { useEffect, useRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Button } from './Button';

export type InfiniteScrollProps = {
  /** Called to load the next batch when the end is approached (or "Load more" is pressed). */
  onLoadMore: () => void;
  /** Whether there is more. When false, observation stops and the display switches to the end indicator. */
  hasMore: boolean;
  /** Whether loading is in progress. While true, onLoadMore is not called automatically. */
  loading?: boolean;
  /** Disables it (stops both automatic loading and the manual button). */
  disabled?: boolean;
  /** When true, this component itself becomes the vertical scroll area (set the height with style). When false, it watches the page's scroll. */
  scrollable?: boolean;
  /** How far before the end to start loading (CSS margin syntax. e.g. '120px'). */
  rootMargin?: string;
  /** Display while loading. */
  loader?: ReactNode;
  /** Display when there is nothing more. */
  endMessage?: ReactNode;
  /** Text of the manual load button. */
  moreLabel?: string;
  /** Accessible name of the region (applied when scrollable). */
  label?: string;
  children?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/**
 * Vertical infinite-scroll loading. Calls onLoadMore when the sentinel at the end becomes visible.
 * It is not called while loading. A "Load more" button is also shown for keyboards and environments without support.
 */
export function InfiniteScroll({
  onLoadMore,
  hasMore,
  loading = false,
  disabled = false,
  scrollable = false,
  rootMargin = '0px',
  loader = '読み込み中…',
  endMessage = 'ここまで',
  moreLabel = 'もっと読む',
  label,
  className,
  children,
  ...rest
}: InfiniteScrollProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadRef = useRef(onLoadMore);
  loadRef.current = onLoadMore;

  const statusRef = useRef<HTMLDivElement>(null);
  const moreFocused = useRef(false);

  const inert = loading || disabled;
  const active = hasMore && !inert;

  // If the display switches to the end while the manual button has focus, move focus to the status display (do not drop it to body).
  useEffect(() => {
    if (hasMore || !moreFocused.current) return;
    moreFocused.current = false;
    const current = document.activeElement;
    if (!current || current === document.body) statusRef.current?.focus();
  }, [hasMore]);

  useEffect(() => {
    const target = sentinelRef.current;
    if (!active || !target || typeof IntersectionObserver === 'undefined') return;
    // Recreated each time loading completes, so if the sentinel is still visible after completion, the initial notification continues loading.
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadRef.current();
      },
      { root: scrollable ? rootRef.current : null, rootMargin },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [active, scrollable, rootMargin]);

  const classes = ['rgu-infinitescroll', className].filter(Boolean).join(' ');
  return (
    <div
      {...rest}
      ref={rootRef}
      role={scrollable ? 'region' : undefined}
      aria-label={scrollable ? label : undefined}
      tabIndex={scrollable ? 0 : undefined}
      aria-busy={loading || undefined}
      aria-disabled={disabled || undefined}
      data-scrollable={scrollable ? '' : undefined}
      className={classes}
    >
      <div className="rgu-infinitescroll__items">{children}</div>
      <div ref={sentinelRef} className="rgu-infinitescroll__sentinel" aria-hidden="true" />
      <div className="rgu-infinitescroll__footer">
        {hasMore && (
          <Button
            className="rgu-infinitescroll__more"
            aria-disabled={inert || undefined}
            onFocus={() => {
              moreFocused.current = true;
            }}
            onBlur={(e) => {
              if (e.relatedTarget) moreFocused.current = false;
            }}
            onClick={() => {
              if (inert) return;
              loadRef.current();
            }}
          >
            {moreLabel}
          </Button>
        )}
        <div ref={statusRef} className="rgu-infinitescroll__status" role="status" aria-live="polite" tabIndex={-1}>
          {loading ? (
            <span className="rgu-infinitescroll__loader">{loader}</span>
          ) : !hasMore ? (
            <span className="rgu-infinitescroll__end">{endMessage}</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
