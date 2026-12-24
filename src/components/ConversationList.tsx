import { useId, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';

export type ConversationItem = {
  value: string;
  /** Name (title) of the conversation. */
  label: ReactNode;
  /** Excerpt of the last message, etc. */
  description?: ReactNode;
  /** Supplementary text shown at the top right, such as the time. */
  meta?: ReactNode;
  /** Number of unread messages. The count badge is shown only when 1 or more. */
  unread?: number;
  disabled?: boolean;
};

export type ConversationListProps = {
  items: ConversationItem[];
  /** When set, controlled mode (the consumer owns the selection). */
  value?: string;
  /** Initial selection in uncontrolled mode. */
  defaultValue?: string;
  /** Called when the selection moves (arrow keys, Home / End, click). */
  onValueChange?: (value: string) => void;
  /** Called when confirmed (Enter / Space, click). */
  onSelect?: (value: string) => void;
} & Omit<HTMLAttributes<HTMLUListElement>, 'onSelect' | 'defaultValue'>;

const enabled = (item: ConversationItem | undefined): item is ConversationItem => !!item && !item.disabled;

/** A list for switching conversations. Lists title, excerpt, time, and unread count, and shows a cursor symbol on the selected conversation. */
export function ConversationList({
  items,
  value,
  defaultValue,
  onValueChange,
  onSelect,
  className,
  onKeyDown,
  tabIndex = 0,
  ...rest
}: ConversationListProps) {
  const baseId = useId();
  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const current = value !== undefined ? value : inner;
  const classes = ['rgu-conversation-list', className].filter(Boolean).join(' ');

  const change = (next: string) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  // Skip disabled conversations. Stops at the ends (does not loop).
  const move = (step: 1 | -1) => {
    const from = items.findIndex((item) => item.value === current);
    const start = from === -1 ? (step === 1 ? 0 : items.length - 1) : from + step;
    for (let i = start; i >= 0 && i < items.length; i += step) {
      const item = items[i];
      if (enabled(item)) {
        if (item.value !== current) change(item.value);
        return;
      }
    }
  };

  const jump = (target: ConversationItem | undefined) => {
    if (target && target.value !== current) change(target.value);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      jump(items.find(enabled));
    } else if (event.key === 'End') {
      event.preventDefault();
      jump([...items].reverse().find(enabled));
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const item = items.find((it) => it.value === current);
      if (enabled(item)) onSelect?.(item.value);
    }
  };

  const activeIndex = items.findIndex((item) => item.value === current);

  return (
    <ul
      {...rest}
      role="listbox"
      tabIndex={tabIndex}
      aria-activedescendant={activeIndex >= 0 ? `${baseId}-${activeIndex}` : undefined}
      className={classes}
      onKeyDown={handleKeyDown}
    >
      {items.map((item, index) => {
        const unread = item.unread && item.unread > 0 ? item.unread : 0;
        return (
          <li
            key={item.value}
            id={`${baseId}-${index}`}
            role="option"
            aria-selected={item.value === current}
            aria-disabled={item.disabled ? true : undefined}
            className="rgu-conversation-list__item"
            onClick={() => {
              if (item.disabled) return;
              change(item.value);
              onSelect?.(item.value);
            }}
          >
            <span className="rgu-conversation-list__head">
              <span className="rgu-conversation-list__label">{item.label}</span>
              {item.meta != null && <span className="rgu-conversation-list__meta">{item.meta}</span>}
            </span>
            {(item.description != null || unread > 0) && (
              <span className="rgu-conversation-list__body">
                {item.description != null && (
                  <span className="rgu-conversation-list__description">{item.description}</span>
                )}
                {unread > 0 && (
                  <span className="rgu-conversation-list__unread" aria-label={`未読 ${unread} 件`}>
                    {unread}
                  </span>
                )}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
