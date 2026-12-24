import { useId, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';

export type TabItem = { value: string; label: ReactNode; content: ReactNode; disabled?: boolean };

export type TabsProps = {
  items: TabItem[];
  /** When given, controlled mode (the consumer owns the selection). */
  value?: string;
  /** Initial selection in uncontrolled mode. */
  defaultValue?: string;
  /** Called when the selection moves (arrow keys, Home / End, click). */
  onValueChange?: (value: string) => void;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'>;

/** Tab switching. Moving with arrow keys activates immediately (does not wrap at the ends). */
export function Tabs({ items, value, defaultValue, onValueChange, className, ...rest }: TabsProps) {
  const baseId = useId();
  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const classes = ['rgu-tabs', className].filter(Boolean).join(' ');

  const requested = value !== undefined ? value : inner;
  const enabled = (item: TabItem | undefined): item is TabItem => !!item && !item.disabled;
  // When the selection is unset, missing, or disabled, treat the first enabled tab as the effective selection (to keep display and tabIndex consistent).
  const selectedItem = items.find((item) => item.value === requested && enabled(item)) ?? items.find(enabled);
  const current = selectedItem?.value;

  const change = (next: string) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const activate = (index: number) => {
    const item = items[index];
    if (!enabled(item)) return;
    if (item.value !== current) change(item.value);
    tabRefs.current[index]?.focus();
  };

  // Skip disabled tabs. Stop at the ends (no wrapping).
  const move = (step: 1 | -1) => {
    const from = items.findIndex((item) => item.value === current);
    for (let i = from + step; i >= 0 && i < items.length; i += step) {
      if (enabled(items[i])) {
        activate(i);
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        move(1);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        move(-1);
        break;
      case 'Home':
        event.preventDefault();
        activate(items.findIndex(enabled));
        break;
      case 'End': {
        event.preventDefault();
        const last = [...items].reverse().findIndex(enabled);
        if (last !== -1) activate(items.length - 1 - last);
        break;
      }
    }
  };

  const tabId = (index: number) => `${baseId}-tab-${index}`;
  const panelId = (index: number) => `${baseId}-panel-${index}`;
  const selectedIndex = items.findIndex((item) => item.value === current);

  return (
    <div {...rest} className={classes}>
      <div role="tablist" className="rgu-tabs__list" onKeyDown={handleKeyDown}>
        {items.map((item, index) => {
          const selected = item.value === current;
          return (
            <button
              key={item.value}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={tabId(index)}
              aria-selected={selected}
              aria-controls={selected ? panelId(index) : undefined}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              className="rgu-tabs__tab"
              onClick={() => activate(index)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {selectedIndex >= 0 && (
        <div
          role="tabpanel"
          id={panelId(selectedIndex)}
          aria-labelledby={tabId(selectedIndex)}
          className="rgu-tabs__panel"
        >
          {items[selectedIndex]?.content}
        </div>
      )}
    </div>
  );
}
