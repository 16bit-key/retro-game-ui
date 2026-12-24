// @internal-module Common foundation for Modal / BottomSheet, etc. (not exported from src/index.ts).
import { useEffect, useId, useRef } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import { FOCUSABLE, useFocusTrap } from './overlay';

export type OverlayPlacement = 'center' | 'bottom';

export type OverlayCoreProps = {
  open: boolean;
  placement: OverlayPlacement;
  onClose?: () => void;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  title?: ReactNode;
  /** Prefix per component (used to qualify class names). */
  kind: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'title'>;

/**
 * Internal foundation shared by Modal and BottomSheet (not public).
 * Handles the backdrop, closing on Esc / backdrop click, keeping and restoring focus, and the dialog aria attributes.
 * Does not use a portal and renders in place at the call site (to keep theme attribute inheritance). Position is decided by CSS fixed.
 */
export function OverlayCore({
  open,
  placement,
  onClose,
  closeOnBackdrop = true,
  closeOnEscape = true,
  title,
  kind,
  className,
  children,
  onKeyDown,
  ...rest
}: OverlayCoreProps) {
  if (!open) return null;
  return (
    <OverlayBody
      {...rest}
      placement={placement}
      onClose={onClose}
      closeOnBackdrop={closeOnBackdrop}
      closeOnEscape={closeOnEscape}
      title={title}
      kind={kind}
      className={className}
      onKeyDown={onKeyDown}
    >
      {children}
    </OverlayBody>
  );
}

function OverlayBody({
  placement,
  onClose,
  closeOnBackdrop,
  closeOnEscape,
  title,
  kind,
  className,
  children,
  onKeyDown,
  ...rest
}: Omit<OverlayCoreProps, 'open'>) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Remember the focus position at open time, move focus inside, and restore it on close (unmount)
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    if (panel && !panel.contains(document.activeElement)) {
      (panel.querySelector<HTMLElement>(FOCUSABLE) ?? panel).focus();
    }
    return () => {
      if (previous && previous.isConnected) previous.focus();
    };
  }, []);

  const trapTab = useFocusTrap(panelRef);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'Escape' && closeOnEscape) {
      event.preventDefault();
      event.stopPropagation();
      onCloseRef.current?.();
      return;
    }
    trapTab(event);
  };

  const hasTitle = title !== undefined && title !== null && title !== false && title !== '';
  const classes = [`rgu-${kind}`, className].filter(Boolean).join(' ');
  return (
    <div className="rgu-overlay" data-placement={placement} onKeyDown={handleKeyDown}>
      <div
        className="rgu-overlay__backdrop"
        data-testid={`rgu-${kind}-backdrop`}
        aria-hidden="true"
        onClick={() => {
          if (closeOnBackdrop) onCloseRef.current?.();
        }}
      />
      <div
        {...rest}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={hasTitle ? titleId : undefined}
        tabIndex={-1}
        className={`rgu-overlay__panel ${classes}`}
      >
        {hasTitle && (
          <h2 id={titleId} className={`rgu-${kind}__title`}>
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>
  );
}
