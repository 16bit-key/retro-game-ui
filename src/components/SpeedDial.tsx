import { useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import { Fab } from './Fab';
import type { FabPosition } from './Fab';

export type SpeedDialAction = {
  value: string;
  label: ReactNode;
  /** Symbol character. */
  icon?: ReactNode;
  disabled?: boolean;
};

export type SpeedDialProps = {
  actions: SpeedDialAction[];
  /** When given, controlled mode (the consumer owns open/closed). */
  open?: boolean;
  /** Initial state in uncontrolled mode. Default is closed. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called when an action is chosen (choosing closes it). */
  onAction?: (value: string) => void;
  /** Direction in which it expands. */
  direction?: 'up' | 'down';
  /** Fixed position (same as Fab). */
  position?: FabPosition;
  /** Name of the open button (aria-label). */
  label: string;
  /** Symbol character of the open button. Default is + . */
  icon?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/** Several actions expand from a Fab. Esc closes it, and the up/down keys move between actions. */
export function SpeedDial({
  actions,
  open,
  defaultOpen = false,
  onOpenChange,
  onAction,
  direction = 'up',
  position = 'none',
  label,
  icon = '+',
  className,
  ...rest
}: SpeedDialProps) {
  const [inner, setInner] = useState(defaultOpen);
  const isOpen = open !== undefined ? open : inner;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const classes = [
    'rgu-speeddial',
    `rgu-speeddial--${direction}`,
    position !== 'none' && `rgu-speeddial--${position}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const change = (next: boolean) => {
    if (open === undefined) setInner(next);
    onOpenChange?.(next);
  };

  const items = () => Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []);

  // Arrow keys while open. Following the expand direction, the direction away from the trigger is "next".
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      change(false);
      triggerRef.current?.focus();
      return;
    }
    const away = direction === 'up' ? 'ArrowUp' : 'ArrowDown';
    const back = direction === 'up' ? 'ArrowDown' : 'ArrowUp';
    if (event.key !== away && event.key !== back) return;
    event.preventDefault();
    const list = items();
    const at = list.findIndex((el) => el === document.activeElement);
    // list is in DOM order (closest to the trigger first). From the trigger, "away" goes to the first item.
    if (event.key === away) list[at === -1 ? 0 : Math.min(at + 1, list.length - 1)]?.focus();
    else if (at <= 0) triggerRef.current?.focus();
    else list[at - 1]?.focus();
  };

  return (
    <div {...rest} className={classes} onKeyDown={handleKeyDown}>
      <Fab
        ref={triggerRef}
        label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => change(!isOpen)}
      >
        {icon}
      </Fab>
      {isOpen && (
        <div ref={listRef} role="menu" aria-label={label} className="rgu-speeddial__actions">
          {actions.map((action) => (
            <button
              key={action.value}
              type="button"
              role="menuitem"
              className="rgu-speeddial__action"
              disabled={action.disabled}
              onClick={() => {
                onAction?.(action.value);
                change(false);
                triggerRef.current?.focus();
              }}
            >
              {action.icon !== undefined && (
                <span className="rgu-speeddial__icon" aria-hidden="true">
                  {action.icon}
                </span>
              )}
              <span className="rgu-speeddial__label">{action.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
