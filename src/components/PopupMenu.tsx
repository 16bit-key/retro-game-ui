import { useEffect, useId, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';

/**
 * A menu item.
 *
 * An item's `value` is also used as the React key, so it must be unique within the same menu.
 * If duplicated, keys collide and rendering and selection stop working correctly (duplicates are not checked).
 */
export type PopupMenuItem =
  | { value: string; label: ReactNode; disabled?: boolean; separator?: false }
  | { separator: true; value?: string };

export type PopupMenuProps = {
  /** Contents of the button that triggers opening. */
  trigger: ReactNode;
  /** The list of items. The `value` of selectable items must be unique (it is used as the key). */
  items: PopupMenuItem[];
  /** When set, controlled mode (the consumer owns open/closed). */
  open?: boolean;
  /** Initial state in uncontrolled mode. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called when an item is chosen (click, Enter / Space). Choosing closes the menu. */
  onSelect?: (value: string) => void;
  /** Accessible name of the menu itself. */
  menuLabel?: string;
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLSpanElement>, 'onSelect' | 'children'>;

type ActionItem = Extract<PopupMenuItem, { separator?: false }>;
const isAction = (item: PopupMenuItem): item is ActionItem => item.separator !== true;

const ENABLED_ITEM = '[role="menuitem"]:not([aria-disabled="true"])';

/** A popup menu opened from a button. Move between items with the arrow keys, choose with Enter / Space, and close with Esc or a click outside. */
export function PopupMenu({
  trigger,
  items,
  open,
  defaultOpen = false,
  onOpenChange,
  onSelect,
  menuLabel,
  disabled = false,
  className,
  ...rest
}: PopupMenuProps) {
  const baseId = useId();
  const [inner, setInner] = useState(defaultOpen);
  const isOpen = !disabled && (open !== undefined ? open : inner);
  const rootRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const classes = ['rgu-popup-menu', className].filter(Boolean).join(' ');

  const setOpen = (next: boolean) => {
    if (open === undefined) setInner(next);
    if (next !== isOpen) onOpenChange?.(next);
  };

  const enabledItems = () => Array.from(menuRef.current?.querySelectorAll<HTMLElement>(ENABLED_ITEM) ?? []);

  const focusAt = (index: 'first' | 'last' | number) => {
    const list = enabledItems();
    if (list.length === 0) return;
    const target = index === 'first' ? 0 : index === 'last' ? list.length - 1 : index;
    list[Math.min(list.length - 1, Math.max(0, target))]?.focus();
  };

  // When opened, move focus to the first item (so keyboard interaction can continue)
  useEffect(() => {
    if (isOpen) focusAt('first');
  }, [isOpen]);

  // Close on a click outside
  useEffect(() => {
    if (!isOpen) return;
    const onDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [isOpen]);

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (isOpen) focusAt(event.key === 'ArrowDown' ? 'first' : 'last');
      else setOpen(true);
    }
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const list = enabledItems();
    const at = list.indexOf(document.activeElement as HTMLElement);
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusAt(at + 1 >= list.length ? 0 : at + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        focusAt(at <= 0 ? 'last' : at - 1);
        break;
      case 'Home':
        event.preventDefault();
        focusAt('first');
        break;
      case 'End':
        event.preventDefault();
        focusAt('last');
        break;
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  };

  const choose = (item: ActionItem) => {
    if (item.disabled) return;
    onSelect?.(item.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <span {...rest} ref={rootRef} className={classes}>
      <button
        ref={triggerRef}
        type="button"
        className="rgu-button rgu-popup-menu__trigger"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? `${baseId}-menu` : undefined}
        disabled={disabled}
        onClick={() => setOpen(!isOpen)}
        onKeyDown={handleTriggerKeyDown}
      >
        {trigger}
      </button>
      {isOpen && (
        <ul
          ref={menuRef}
          id={`${baseId}-menu`}
          role="menu"
          aria-label={menuLabel}
          className="rgu-popup-menu__list"
          onKeyDown={handleMenuKeyDown}
        >
          {items.map((item, index) =>
            isAction(item) ? (
              <li
                key={item.value}
                role="menuitem"
                tabIndex={-1}
                aria-disabled={item.disabled ? true : undefined}
                className="rgu-popup-menu__item"
                onClick={() => choose(item)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    choose(item);
                  }
                }}
              >
                {item.label}
              </li>
            ) : (
              <li key={`sep-${index}`} role="separator" className="rgu-popup-menu__separator" />
            ),
          )}
        </ul>
      )}
    </span>
  );
}
