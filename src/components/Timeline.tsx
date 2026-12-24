import type { HTMLAttributes, ReactNode } from 'react';

export type TimelineItem = {
  title: ReactNode;
  /** Display of time, date, etc. */
  time?: ReactNode;
  /** Supplementary body text. */
  content?: ReactNode;
  /** Highlights as the current position. */
  current?: boolean;
  key?: string;
};

export interface TimelineProps extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  items: TimelineItem[];
}

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** Vertical chronological list. One variant with dots on a left line. */
export function Timeline({ items, className, ...rest }: TimelineProps) {
  const classes = ['rgu-timeline', className].filter(Boolean).join(' ');
  return (
    <ol {...rest} className={classes}>
      {items.map((item, index) => (
        <li
          key={item.key ?? index}
          className="rgu-timeline__item"
          aria-current={item.current ? 'step' : undefined}
          data-current={item.current ? '' : undefined}
        >
          <span className="rgu-timeline__dot" aria-hidden="true" />
          {has(item.time) && <span className="rgu-timeline__time">{item.time}</span>}
          <span className="rgu-timeline__title">{item.title}</span>
          {has(item.content) && <div className="rgu-timeline__content">{item.content}</div>}
        </li>
      ))}
    </ol>
  );
}
