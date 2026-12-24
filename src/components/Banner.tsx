import type { HTMLAttributes, ReactNode } from 'react';

export type BannerTone = 'info' | 'success' | 'warning' | 'danger';

export type BannerProps = {
  tone?: BannerTone;
  title?: ReactNode;
  /** Symbol placed to the left of the heading. */
  icon?: ReactNode;
  /** Actions placed below the body (button row, etc.). */
  actions?: ReactNode;
  /** When given, shows a close button. Showing and hiding is up to the consumer. */
  onClose?: () => void;
} & Omit<HTMLAttributes<HTMLDivElement>, 'title'>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** Large announcement band. Has a heading, body and action row, and can also be closed. */
export function Banner({
  tone = 'info',
  title,
  icon,
  actions,
  onClose,
  className,
  children,
  role,
  ...rest
}: BannerProps) {
  const classes = ['rgu-banner', `rgu-banner--${tone}`, className].filter(Boolean).join(' ');
  return (
    <div {...rest} role={role ?? (tone === 'danger' ? 'alert' : 'status')} className={classes}>
      {has(icon) && (
        <span className="rgu-banner__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <div className="rgu-banner__body">
        {has(title) && <p className="rgu-banner__title">{title}</p>}
        {has(children) && <div className="rgu-banner__text">{children}</div>}
        {has(actions) && <div className="rgu-banner__actions">{actions}</div>}
      </div>
      {onClose && (
        <button type="button" className="rgu-banner__close" aria-label="閉じる" onClick={onClose}>
          <span aria-hidden="true">×</span>
        </button>
      )}
    </div>
  );
}
