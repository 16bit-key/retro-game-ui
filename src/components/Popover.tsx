import { cloneElement, useEffect, useId, useRef, useState } from 'react';
import type { HTMLAttributes, MouseEvent, ReactElement, ReactNode } from 'react';
import { useEscape } from './overlay';

export type PopoverPlacement = 'bottom' | 'top' | 'left' | 'right';

export type PopoverProps = {
  /** The element that toggles open/closed (a button, etc.). ARIA attributes and events are attached to this element. */
  trigger: ReactElement<Record<string, unknown>>;
  /** Contents of the popover. */
  children?: ReactNode;
  /** When set, controlled mode (the consumer owns open/closed). */
  open?: boolean;
  /** Initial state in uncontrolled mode. */
  defaultOpen?: boolean;
  /** Called when open/closed changes (click, click outside, Esc, hover). */
  onOpenChange?: (open: boolean) => void;
  /** How it opens. click toggles on each press, hover opens only while hovered (it also opens on focus). */
  openOn?: 'click' | 'hover';
  /** Side of the target on which it opens. */
  placement?: PopoverPlacement;
  /** Accessible name of the popover. */
  'aria-label'?: string;
} & Omit<HTMLAttributes<HTMLSpanElement>, 'children'>;

/** A generic popover tied to a target. Closes on a click outside and on Esc. A hover-to-open variant can also be chosen. */
export function Popover({
  trigger,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  openOn = 'click',
  placement = 'bottom',
  className,
  'aria-label': ariaLabel,
  ...rest
}: PopoverProps) {
  const panelId = useId();
  const rootRef = useRef<HTMLSpanElement>(null);
  const [inner, setInner] = useState(defaultOpen);
  const current = open !== undefined ? open : inner;

  const set = (next: boolean) => {
    if (next === current) return;
    if (open === undefined) setInner(next);
    onOpenChange?.(next);
  };

  useEscape(current, () => set(false));

  // Close on a click outside (observe only while open)
  const setRef = useRef(set);
  useEffect(() => {
    setRef.current = set;
  });
  useEffect(() => {
    if (!current) return;
    const onDown = (event: globalThis.MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setRef.current(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [current]);

  const hover = openOn === 'hover';
  const props = trigger.props as Record<string, unknown>;
  const call = (name: string, event: unknown) => {
    const fn = props[name];
    if (typeof fn === 'function') (fn as (e: unknown) => void)(event);
  };

  const triggerNode = cloneElement(trigger, {
    'aria-haspopup': 'dialog',
    'aria-expanded': current,
    'aria-controls': current ? panelId : undefined,
    onClick: (event: MouseEvent) => {
      call('onClick', event);
      if (!hover) set(!current);
    },
    ...(hover
      ? {
          onFocus: (event: unknown) => {
            call('onFocus', event);
            set(true);
          },
        }
      : {}),
  });

  const classes = ['rgu-popover', className].filter(Boolean).join(' ');
  return (
    <span
      {...rest}
      ref={rootRef}
      className={classes}
      onMouseEnter={(event) => {
        rest.onMouseEnter?.(event);
        if (hover) set(true);
      }}
      onMouseLeave={(event) => {
        rest.onMouseLeave?.(event);
        if (hover) set(false);
      }}
      onBlur={(event) => {
        rest.onBlur?.(event);
        if (hover && !event.currentTarget.contains(event.relatedTarget as Node | null)) set(false);
      }}
    >
      {triggerNode}
      {current && (
        <span id={panelId} role="dialog" aria-label={ariaLabel} data-placement={placement} className="rgu-popover__panel">
          {children}
        </span>
      )}
    </span>
  );
}
