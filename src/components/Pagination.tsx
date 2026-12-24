import { useState } from 'react';
import type { HTMLAttributes } from 'react';

export type PaginationProps = {
  /** Total number of pages. */
  count: number;
  /** When given, controlled mode (the consumer owns the current page). 1-based. */
  page?: number;
  /** Initial page in uncontrolled mode. Default is 1. */
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Number of page numbers shown on each side of the current page. Default 1. */
  siblingCount?: number;
  /** Number of page numbers shown at each end. Default 1. */
  boundaryCount?: number;
  /** Show the first / last buttons. */
  showFirstLast?: boolean;
  disabled?: boolean;
  /** Name of the navigation (aria-label). */
  label?: string;
} & Omit<HTMLAttributes<HTMLElement>, 'defaultValue'>;

type Slot = number | 'gap-start' | 'gap-end';

const range = (from: number, to: number): number[] =>
  to < from ? [] : Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Computes the sequence of page numbers and ellipses (…) to show. When an ellipsis would hide only one page, that page number is shown instead. */
export function paginationSlots(count: number, page: number, siblingCount: number, boundaryCount: number): Slot[] {
  if (count <= 0) return [];
  const startPages = range(1, Math.min(boundaryCount, count));
  const endPages = range(Math.max(count - boundaryCount + 1, boundaryCount + 1), count);
  const siblingsStart = Math.max(
    Math.min(page - siblingCount, count - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    endPages.length > 0 ? endPages[0]! - 2 : count - 1,
  );
  const startGap: Slot[] =
    siblingsStart > boundaryCount + 2 ? ['gap-start'] : boundaryCount + 1 < count - boundaryCount ? [boundaryCount + 1] : [];
  const endGap: Slot[] =
    siblingsEnd < count - boundaryCount - 1 ? ['gap-end'] : count - boundaryCount > boundaryCount ? [count - boundaryCount] : [];
  return [...startPages, ...startGap, ...range(siblingsStart, siblingsEnd), ...endGap, ...endPages];
}

/** Sequence of page numbers. The current page has aria-current="page". */
export function Pagination({
  count,
  page,
  defaultPage = 1,
  onPageChange,
  siblingCount = 1,
  boundaryCount = 1,
  showFirstLast = false,
  disabled = false,
  label = 'ページ送り',
  className,
  ...rest
}: PaginationProps) {
  const [inner, setInner] = useState(defaultPage);
  const requested = page !== undefined ? page : inner;
  const current = Math.min(Math.max(requested, 1), Math.max(count, 1));
  const classes = ['rgu-pagination', className].filter(Boolean).join(' ');

  const go = (next: number) => {
    if (disabled || next < 1 || next > count || next === current) return;
    if (page === undefined) setInner(next);
    onPageChange?.(next);
  };

  const control = (name: string, symbol: string, target: number, off: boolean) => (
    <li key={name}>
      <button
        type="button"
        className="rgu-pagination__item rgu-pagination__control"
        aria-label={name}
        disabled={disabled || off}
        onClick={() => go(target)}
      >
        <span aria-hidden="true">{symbol}</span>
      </button>
    </li>
  );

  return (
    <nav {...rest} aria-label={label} className={classes}>
      <ul className="rgu-pagination__list">
        {showFirstLast && control('最初のページ', '«', 1, current <= 1)}
        {control('前のページ', '‹', current - 1, current <= 1)}
        {paginationSlots(count, current, siblingCount, boundaryCount).map((slot) =>
          typeof slot === 'number' ? (
            <li key={slot}>
              <button
                type="button"
                className="rgu-pagination__item"
                aria-label={`${slot} ページ`}
                aria-current={slot === current ? 'page' : undefined}
                disabled={disabled}
                onClick={() => go(slot)}
              >
                {slot}
              </button>
            </li>
          ) : (
            <li key={slot} className="rgu-pagination__gap" aria-hidden="true">
              {'…'}
            </li>
          ),
        )}
        {control('次のページ', '›', current + 1, current >= count)}
        {showFirstLast && control('最後のページ', '»', count, current >= count)}
      </ul>
    </nav>
  );
}
