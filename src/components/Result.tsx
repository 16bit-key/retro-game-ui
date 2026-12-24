import type { HTMLAttributes, ReactNode } from 'react';

export type ResultTone = 'info' | 'success' | 'warning' | 'danger';

export type ResultProps = {
  tone?: ResultTone;
  title?: ReactNode;
  description?: ReactNode;
  /** Replaces the default symbol. */
  icon?: ReactNode;
  /** Actions placed below (button row, etc.). */
  actions?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, 'title'>;

const DEFAULT_ICONS: Record<ResultTone, string> = {
  info: 'i',
  success: '✓',
  warning: '!',
  danger: '✕',
};

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** Result screen. tone switches the state (success, failure, info, warning), and a large symbol, heading, description and actions are centered. */
export function Result({
  tone = 'info',
  title,
  description,
  icon,
  actions,
  className,
  children,
  role,
  ...rest
}: ResultProps) {
  const classes = ['rgu-result', `rgu-result--${tone}`, className].filter(Boolean).join(' ');
  return (
    <div {...rest} role={role ?? (tone === 'danger' ? 'alert' : 'status')} className={classes}>
      <span className="rgu-result__icon" aria-hidden="true">
        {has(icon) ? icon : DEFAULT_ICONS[tone]}
      </span>
      {has(title) && <p className="rgu-result__title">{title}</p>}
      {has(description) && <p className="rgu-result__description">{description}</p>}
      {has(children) && <div className="rgu-result__body">{children}</div>}
      {has(actions) && <div className="rgu-result__actions">{actions}</div>}
    </div>
  );
}
