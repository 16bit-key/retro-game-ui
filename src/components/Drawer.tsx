import { useEffect, useRef, useState } from 'react';
import { FOCUSABLE, useFocusTrap, useRestoreFocus } from './overlay';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';

export type DrawerVariant = 'persistent' | 'overlay';
export type DrawerSide = 'left' | 'right';

export type DrawerProps = {
  /** When set, controlled mode (the consumer owns open/closed). */
  open?: boolean;
  /** Initial state in uncontrolled mode. Default is closed. */
  defaultOpen?: boolean;
  /** Called when open/closed is requested (click on the scrim, Esc). */
  onOpenChange?: (open: boolean) => void;
  /** persistent: permanent (hidden when closed; how the main area expands is up to the consumer's layout) / overlay: overlaps with a scrim. */
  variant?: DrawerVariant;
  /** Side it comes out from. */
  side?: DrawerSide;
  /** Name of the navigation (aria-label). */
  label: string;
  children?: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, 'children'>;

/** A drawer for navigation. The consumer lays out the items inside (styles such as navigation link rows can be used as they are). */
export function Drawer({
  open,
  defaultOpen = false,
  onOpenChange,
  variant = 'persistent',
  side = 'left',
  label,
  className,
  children,
  onKeyDown,
  ...rest
}: DrawerProps) {
  const [inner, setInner] = useState(defaultOpen);
  const isOpen = open !== undefined ? open : inner;
  const panelRef = useRef<HTMLElement>(null);
  const overlay = variant === 'overlay';

  const request = (next: boolean) => {
    if (open === undefined) setInner(next);
    onOpenChange?.(next);
  };

  const trapTab = useFocusTrap(panelRef);

  // Remember the focus position before opening (declare this before the focus move below).
  useRestoreFocus(overlay && isOpen);

  // When opened with a scrim, move focus to the first focusable element in the panel (or the panel if there is none).
  useEffect(() => {
    if (!overlay || !isOpen) return;
    const panel = panelRef.current;
    if (panel) (panel.querySelector<HTMLElement>(FOCUSABLE) ?? panel).focus();
  }, [overlay, isOpen]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (overlay && !event.defaultPrevented) trapTab(event);
    if (overlay && event.key === 'Escape' && !event.defaultPrevented) {
      event.stopPropagation();
      request(false);
    }
  };

  const classes = ['rgu-drawer', `rgu-drawer--${variant}`, `rgu-drawer--${side}`, className]
    .filter(Boolean)
    .join(' ');

  const panel = (
    <nav
      tabIndex={overlay ? -1 : undefined}
      {...rest}
      ref={panelRef}
      aria-label={label}
      aria-modal={overlay ? true : undefined}
      role={overlay ? 'dialog' : undefined}
      hidden={overlay ? undefined : !isOpen}
      className={classes}
      onKeyDown={handleKeyDown}
    >
      {children}
    </nav>
  );

  if (!overlay) return panel;
  if (!isOpen) return null;
  return (
    <div className="rgu-drawer-root">
      <div className="rgu-drawer__backdrop" aria-hidden="true" data-testid="rgu-drawer-backdrop" onClick={() => request(false)} />
      {panel}
    </div>
  );
}
