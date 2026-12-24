import type { HTMLAttributes, ReactNode } from 'react';

export type SnackbarPosition = 'bottom' | 'top' | 'left' | 'right';

export type SnackbarProps = {
  /** Showing and hiding (including auto-dismissal) is up to the consumer. */
  open: boolean;
  position?: SnackbarPosition;
  /** When given, shows an action button. */
  action?: { label: ReactNode; onClick: () => void };
  /** When given, shows a close button. */
  onClose?: () => void;
} & HTMLAttributes<HTMLDivElement>;

/** Notification overlaid at the edge of the screen (display component only; no queue management or auto-dismissal). */
export function Snackbar({
  open,
  position = 'bottom',
  action,
  onClose,
  className,
  children,
  role,
  ...rest
}: SnackbarProps) {
  if (!open) return null;
  const classes = ['rgu-snackbar', className].filter(Boolean).join(' ');
  return (
    <div {...rest} role={role ?? 'status'} data-position={position} className={classes}>
      <div className="rgu-snackbar__message">{children}</div>
      {action && (
        <button type="button" className="rgu-snackbar__action" onClick={action.onClick}>
          {action.label}
        </button>
      )}
      {onClose && (
        <button type="button" className="rgu-snackbar__close" aria-label="閉じる" onClick={onClose}>
          <span aria-hidden="true">×</span>
        </button>
      )}
    </div>
  );
}
