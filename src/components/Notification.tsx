import type { HTMLAttributes, ReactNode } from 'react';
import { Icon } from './Icon';

export type NotificationTone = 'info' | 'success' | 'warning' | 'danger';

export type NotificationProps = {
  tone?: NotificationTone;
  title?: ReactNode;
  /** When given, shows a close button. Showing and hiding is up to the consumer. */
  onClose?: () => void;
} & Omit<HTMLAttributes<HTMLDivElement>, 'title'>;

/** Band-style notification bar placed within the screen (no toast foundation or auto-dismissal). */
export function Notification({
  tone = 'info',
  title,
  onClose,
  className,
  children,
  role,
  ...rest
}: NotificationProps) {
  const classes = ['rgu-notification', `rgu-notification--${tone}`, className].filter(Boolean).join(' ');
  const hasTitle = title !== undefined && title !== null && title !== false && title !== '';
  return (
    <div {...rest} role={role ?? (tone === 'danger' ? 'alert' : 'status')} className={classes}>
      <div className="rgu-notification__body">
        {hasTitle && <p className="rgu-notification__title">{title}</p>}
        {children}
      </div>
      {onClose && (
        <button type="button" className="rgu-notification__close" aria-label="閉じる" onClick={onClose}>
          <Icon name="close" />
        </button>
      )}
    </div>
  );
}
