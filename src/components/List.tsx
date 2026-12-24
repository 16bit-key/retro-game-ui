import type { HTMLAttributes, ReactNode } from 'react';

export type ListItem = {
  key: string;
  /** Heading (primary text). */
  title: ReactNode;
  /** Subtitle (supplementary text under the heading). */
  subtitle?: ReactNode;
  /** Leading decoration (Icon, Avatar, etc.). */
  prepend?: ReactNode;
  /** Trailing decoration (Badge, a value, etc.). */
  append?: ReactNode;
};

export type ListProps = {
  items: ListItem[];
  /** Heading of the whole list (optional). */
  heading?: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

/** Display-only list that can have a heading, a subtitle, and leading / trailing decorations. It has no selection (selection is Menu's job). */
export function List({ items, heading, className, ...rest }: ListProps) {
  const classes = ['rgu-list', className].filter(Boolean).join(' ');
  return (
    <div {...rest} className={classes}>
      {heading ? <div className="rgu-list__heading">{heading}</div> : null}
      <ul className="rgu-list__items">
        {items.map((item) => (
          <li key={item.key} className="rgu-list__item">
            {item.prepend != null ? <span className="rgu-list__prepend">{item.prepend}</span> : null}
            <span className="rgu-list__text">
              <span className="rgu-list__title">{item.title}</span>
              {item.subtitle != null ? <span className="rgu-list__subtitle">{item.subtitle}</span> : null}
            </span>
            {item.append != null ? <span className="rgu-list__append">{item.append}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
