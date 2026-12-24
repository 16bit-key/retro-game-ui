import type { HTMLAttributes, ReactNode } from 'react';

export type EmptyStateProps = {
  /** Symbol at the top center. */
  icon?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** Actions placed below (button row, etc.). */
  actions?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, 'title'>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** Empty state display. Centers a symbol, heading, description and actions. */
export function EmptyState({ icon, title, description, actions, className, children, ...rest }: EmptyStateProps) {
  const classes = ['rgu-empty-state', className].filter(Boolean).join(' ');
  return (
    <div {...rest} className={classes}>
      {has(icon) && (
        <span className="rgu-empty-state__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {has(title) && <p className="rgu-empty-state__title">{title}</p>}
      {has(description) && <p className="rgu-empty-state__description">{description}</p>}
      {has(children) && <div className="rgu-empty-state__body">{children}</div>}
      {has(actions) && <div className="rgu-empty-state__actions">{actions}</div>}
    </div>
  );
}
