import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export type DescriptionItem = {
  label: ReactNode;
  value: ReactNode;
};

export type DescriptionsProps = {
  items: DescriptionItem[];
  /** Number of columns (how many label/value pairs sit side by side). Default 1. */
  columns?: number;
  /** Heading of the table. */
  title?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, 'title'>;

/** Table of label/value pairs. */
export function Descriptions({ items, columns = 1, title, className, style, ...rest }: DescriptionsProps) {
  const count = Math.max(1, Math.floor(columns));
  const classes = ['rgu-descriptions', className].filter(Boolean).join(' ');
  const merged: CSSProperties = { ...style, gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` };
  return (
    <div {...rest} className={classes}>
      {title !== undefined && title !== null && title !== false && <div className="rgu-descriptions__title">{title}</div>}
      <dl className="rgu-descriptions__list" style={merged}>
        {items.map((item, i) => (
          <div key={i} className="rgu-descriptions__pair">
            <dt className="rgu-descriptions__label">{item.label}</dt>
            <dd className="rgu-descriptions__value">{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
