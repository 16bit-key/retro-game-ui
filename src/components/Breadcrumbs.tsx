import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';

export type BreadcrumbItem = {
  label: ReactNode;
  /** When given, it becomes a link. */
  href?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
};

export type BreadcrumbsProps = {
  items: BreadcrumbItem[];
} & HTMLAttributes<HTMLElement>;

/** Breadcrumbs. The separator is --rgu-breadcrumb-separator-content (swapped by theme). The last item is the current location (aria-current). */
export function Breadcrumbs({ items, className, ...rest }: BreadcrumbsProps) {
  const classes = ['rgu-breadcrumbs', className].filter(Boolean).join(' ');
  const last = items.length - 1;
  return (
    <nav aria-label="breadcrumb" {...rest} className={classes}>
      <ol className="rgu-breadcrumbs__list">
        {items.map((item, index) => {
          const current = index === last;
          let body: ReactNode = item.label;
          if (!current && item.href !== undefined) {
            body = (
              <a className="rgu-breadcrumbs__link" href={item.href} onClick={item.onClick}>
                {item.label}
              </a>
            );
          } else if (!current && item.onClick) {
            body = (
              <button type="button" className="rgu-breadcrumbs__link" onClick={item.onClick}>
                {item.label}
              </button>
            );
          }
          return (
            <li
              key={index}
              className="rgu-breadcrumbs__item"
              aria-current={current ? 'page' : undefined}
            >
              {body}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
