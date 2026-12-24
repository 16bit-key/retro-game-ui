import { useEffect, useId, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';

export type MenubarEntry = { value: string; label: ReactNode; disabled?: boolean };
export type MenubarItem = { value: string; label: ReactNode; disabled?: boolean; items: MenubarEntry[] };

export type MenubarProps = {
  /** Heading and the menu items that open beneath it. */
  items: MenubarItem[];
  /** Called when an item is committed (Enter / Space, click). */
  onSelect?: (menu: string, item: string) => void;
} & Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'>;

type PopupProps = {
  id: string;
  labelledBy: string;
  entries: MenubarEntry[];
  active: number;
  onActive: (index: number) => void;
  onPick: (entry: MenubarEntry) => void;
  onKeyDown: (event: KeyboardEvent<HTMLUListElement>) => void;
};

/**
 * Popup menu that opens beneath a heading (internal implementation).
 * Connected to the Menubar itself only through props, so it can later be swapped for a dedicated popup component.
 */
function MenubarPopup({ id, labelledBy, entries, active, onActive, onPick, onKeyDown }: PopupProps) {
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    if (active >= 0) refs.current[active]?.focus();
  }, [active]);

  return (
    <ul id={id} role="menu" aria-labelledby={labelledBy} className="rgu-menubar__popup" onKeyDown={onKeyDown}>
      {entries.map((entry, index) => (
        <li
          key={entry.value}
          ref={(node) => {
            refs.current[index] = node;
          }}
          role="menuitem"
          tabIndex={index === active ? 0 : -1}
          aria-disabled={entry.disabled ? true : undefined}
          data-active={index === active ? '' : undefined}
          className="rgu-menubar__entry"
          onMouseEnter={() => {
            if (!entry.disabled) onActive(index);
          }}
          onClick={() => onPick(entry)}
        >
          {entry.label}
        </li>
      ))}
    </ul>
  );
}

/** Horizontal row of menu headings, each with a popup menu opening beneath it. Arrow keys move between headings and items. */
export function Menubar({ items, onSelect, className, ...rest }: MenubarProps) {
  const baseId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const headerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState(-1);
  const [active, setActive] = useState(-1);
  const [stop, setStop] = useState(0);

  const firstEnabled = (entries: MenubarEntry[]) => entries.findIndex((e) => !e.disabled);
  const lastEnabled = (entries: MenubarEntry[]) => entries.map((e) => !e.disabled).lastIndexOf(true);

  const focusHeader = (index: number) => {
    setStop(index);
    headerRefs.current[index]?.focus();
  };

  const close = (restoreFocus: boolean) => {
    const was = open;
    setOpen(-1);
    setActive(-1);
    if (restoreFocus && was >= 0) focusHeader(was);
  };

  const openMenu = (index: number, byKeyboard: boolean) => {
    const item = items[index];
    if (!item || item.disabled) return;
    setOpen(index);
    setStop(index);
    setActive(byKeyboard ? firstEnabled(item.items) : -1);
  };

  // Move to the adjacent heading. Disabled headings are skipped, and it wraps to the opposite side at the ends.
  const neighbor = (from: number, step: 1 | -1) => {
    for (let n = 1; n <= items.length; n++) {
      const i = (from + step * n + items.length * n) % items.length;
      if (!items[i]?.disabled) return i;
    }
    return from;
  };

  const goHeader = (from: number, step: 1 | -1) => {
    const next = neighbor(from, step);
    if (open >= 0) {
      openMenu(next, true);
      headerRefs.current[next]?.focus();
    } else {
      focusHeader(next);
    }
  };

  const onHeaderKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      goHeader(index, event.key === 'ArrowRight' ? 1 : -1);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const item = items[index]!;
      setStop(index);
      setOpen(index);
      setActive(event.key === 'ArrowDown' ? firstEnabled(item.items) : lastEnabled(item.items));
    } else if (event.key === 'Escape' && open >= 0) {
      event.preventDefault();
      close(true);
    }
  };

  const onPopupKeyDown = (event: KeyboardEvent<HTMLUListElement>, index: number) => {
    const entries = items[index]!.items;
    const step = (dir: 1 | -1) => {
      for (let n = 1; n <= entries.length; n++) {
        const i = (active + dir * n + entries.length * n) % entries.length;
        if (!entries[i]?.disabled) return i;
      }
      return active;
    };
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(step(event.key === 'ArrowDown' ? 1 : -1));
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      setActive(event.key === 'Home' ? firstEnabled(entries) : lastEnabled(entries));
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      goHeader(index, event.key === 'ArrowRight' ? 1 : -1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close(true);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const entry = entries[active];
      if (entry && !entry.disabled) pick(index, entry);
    } else if (event.key === 'Tab') {
      close(false);
    }
  };

  const pick = (index: number, entry: MenubarEntry) => {
    if (entry.disabled) return;
    onSelect?.(items[index]!.value, entry.value);
    close(true);
  };

  // Close on outside click
  useEffect(() => {
    if (open < 0) return;
    const onDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(-1);
        setActive(-1);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const classes = ['rgu-menubar', className].filter(Boolean).join(' ');
  return (
    <div
      {...rest}
      ref={rootRef}
      role="menubar"
      className={classes}
      onBlur={(event) => {
        rest.onBlur?.(event);
        if (open >= 0 && !event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(-1);
          setActive(-1);
        }
      }}
    >
      {items.map((item, index) => {
        const headerId = `${baseId}-h${index}`;
        const popupId = `${baseId}-p${index}`;
        const isOpen = open === index;
        return (
          <div key={item.value} className="rgu-menubar__menu">
            <button
              ref={(node) => {
                headerRefs.current[index] = node;
              }}
              id={headerId}
              type="button"
              role="menuitem"
              tabIndex={index === stop ? 0 : -1}
              disabled={item.disabled}
              aria-haspopup="menu"
              aria-expanded={isOpen}
              aria-controls={isOpen ? popupId : undefined}
              className="rgu-menubar__header"
              onClick={(event) => {
                if (isOpen) close(false);
                else openMenu(index, event.detail === 0);
              }}
              onMouseEnter={() => {
                if (open >= 0 && open !== index) openMenu(index, false);
              }}
              onKeyDown={(event) => onHeaderKeyDown(event, index)}
            >
              {item.label}
            </button>
            {isOpen && (
              <MenubarPopup
                id={popupId}
                labelledBy={headerId}
                entries={item.items}
                active={active}
                onActive={setActive}
                onPick={(entry) => pick(index, entry)}
                onKeyDown={(event) => onPopupKeyDown(event, index)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
