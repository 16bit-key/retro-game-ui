import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode, UIEvent } from 'react';

export type VirtualScrollProps = {
  /** Total number of items. */
  count: number;
  /** Height of one item (px). All items have the same height. */
  itemHeight: number;
  /** Height of the viewport (px). */
  height: number;
  /** Number of extra items rendered outside the viewport. Default 3. */
  overscan?: number;
  /** Returns the content of an item. */
  renderItem: (index: number) => ReactNode;
  /** Key of an item. Falls back to index if omitted. */
  getKey?: (index: number) => string | number;
  /** Accessible name of the region. */
  label?: string;
  /** Called when the rendered range changes (start index, end index; the end is exclusive). */
  onRangeChange?: (start: number, end: number) => void;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/** Vertical scrolling list that renders only the items in the visible range. However many items there are, the DOM holds only a viewport's worth. */
export function VirtualScroll({
  count,
  itemHeight,
  height,
  overscan = 3,
  renderItem,
  getKey,
  label,
  onRangeChange,
  className,
  style,
  tabIndex = 0,
  onScroll,
  ...rest
}: VirtualScrollProps) {
  const [scrollTop, setScrollTop] = useState(0);
  const total = Math.max(0, count);
  const first = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const last = Math.min(total, Math.ceil((scrollTop + height) / itemHeight) + overscan);
  const start = Math.min(first, last);

  const onRangeChangeRef = useRef(onRangeChange);
  useEffect(() => {
    onRangeChangeRef.current = onRangeChange;
  });
  useEffect(() => {
    onRangeChangeRef.current?.(start, last);
  }, [start, last]);

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
    onScroll?.(e);
  };

  const classes = ['rgu-virtualscroll', className].filter(Boolean).join(' ');
  const viewStyle: CSSProperties = { ...style, height };
  const rows: ReactNode[] = [];
  for (let i = start; i < last; i += 1) {
    rows.push(
      <div
        key={getKey ? getKey(i) : i}
        role="listitem"
        aria-posinset={i + 1}
        aria-setsize={total}
        className="rgu-virtualscroll__item"
        style={{ top: i * itemHeight, height: itemHeight }}
      >
        {renderItem(i)}
      </div>,
    );
  }

  return (
    <div
      {...rest}
      role="region"
      aria-label={label}
      tabIndex={tabIndex}
      className={classes}
      style={viewStyle}
      onScroll={handleScroll}
    >
      <div role="list" className="rgu-virtualscroll__list" style={{ height: total * itemHeight }}>
        {rows}
      </div>
    </div>
  );
}
