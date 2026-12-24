import { useEffect, useId, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import { useEscape, useFocusTrap, useRestoreFocus } from './overlay';

export type SpotlightOption = { value: string; label: string; disabled?: boolean };

export type SpotlightProps = {
  options: SpotlightOption[];
  /** Whether it is shown (the consumer owns this). */
  open: boolean;
  /** Called on a close action (Esc, backdrop click, committing a suggestion). */
  onClose?: () => void;
  /** Called when a suggestion is committed (Enter, click). */
  onSelect?: (value: string) => void;
  /** Accessible name of the input. */
  'aria-label'?: string;
  placeholder?: string;
  /** Shown when filtering yields 0 results. */
  emptyText?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'>;

/** Large command search opened in the middle of the screen. Typing filters the suggestions, and arrow keys and Enter commit one. Has a backdrop. */
export function Spotlight({
  options,
  open,
  onClose,
  onSelect,
  'aria-label': ariaLabel = 'コマンド検索',
  placeholder = 'コマンドをさがす',
  emptyText = '該当なし',
  className,
  ...rest
}: SpotlightProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const trapTab = useFocusTrap(panelRef);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);

  const needle = query.trim().toLowerCase();
  const visible = needle ? options.filter((o) => o.label.toLowerCase().includes(needle)) : options;
  const firstEnabled = (list: SpotlightOption[]) => list.findIndex((o) => !o.disabled);

  // Record the focus position from before opening, ahead of the focus-moving logic (effects run in declaration order)
  useRestoreFocus(open);

  // On each open, reset the input to empty, highlight the first suggestion, and focus the input
  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(firstEnabled(options));
    inputRef.current?.focus();
  }, [open]);

  useEscape(open, () => onClose?.());

  if (!open) return null;

  const pick = (option: SpotlightOption) => {
    if (option.disabled) return;
    onSelect?.(option.value);
    onClose?.();
  };

  // Skip disabled items. Stop at the ends (same as Menu).
  const move = (step: 1 | -1) => {
    const start = active === -1 ? (step === 1 ? 0 : visible.length - 1) : active + step;
    for (let i = start; i >= 0 && i < visible.length; i += step) {
      if (!visible[i]?.disabled) {
        setActive(i);
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter') {
      const option = active >= 0 ? visible[active] : undefined;
      if (option && !option.disabled) {
        event.preventDefault();
        pick(option);
      }
    }
  };

  const listId = `${id}-list`;
  const classes = ['rgu-spotlight', className].filter(Boolean).join(' ');
  return (
    <div
      {...rest}
      className={classes}
      onKeyDown={(event) => {
        rest.onKeyDown?.(event);
        if (!event.defaultPrevented) trapTab(event);
      }}
      onMouseDown={(event) => {
        rest.onMouseDown?.(event);
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div ref={panelRef} role="dialog" aria-modal="true" aria-label={ariaLabel} className="rgu-spotlight__panel">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-label={ariaLabel}
          aria-expanded={visible.length > 0}
          aria-autocomplete="list"
          aria-controls={listId}
          aria-activedescendant={active >= 0 && visible[active] ? `${id}-opt-${active}` : undefined}
          placeholder={placeholder}
          className="rgu-spotlight__input"
          value={query}
          onChange={(event) => {
            const text = event.target.value;
            setQuery(text);
            const n = text.trim().toLowerCase();
            const next = n ? options.filter((o) => o.label.toLowerCase().includes(n)) : options;
            setActive(firstEnabled(next));
          }}
          onKeyDown={handleKeyDown}
        />
        {visible.length > 0 ? (
          <ul id={listId} role="listbox" className="rgu-spotlight__list">
            {visible.map((option, index) => (
              <li
                key={option.value}
                id={`${id}-opt-${index}`}
                role="option"
                aria-selected={index === active}
                aria-disabled={option.disabled ? true : undefined}
                data-active={index === active ? '' : undefined}
                className="rgu-spotlight__option"
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => {
                  if (!option.disabled) setActive(index);
                }}
                onClick={() => pick(option)}
              >
                {option.label}
              </li>
            ))}
          </ul>
        ) : (
          <div id={listId} role="status" className="rgu-spotlight__empty">
            {emptyText}
          </div>
        )}
      </div>
    </div>
  );
}
