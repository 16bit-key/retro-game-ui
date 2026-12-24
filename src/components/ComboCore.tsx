// @internal-module Shared foundation for Autocomplete / Combobox / MultiSelect and the like (not exported from src/index.ts).
import { useEffect, useId, useRef, useState } from 'react';
import type { FocusEvent, InputHTMLAttributes, KeyboardEvent, ReactNode } from 'react';

export type ComboOption = { value: string; label: string; disabled?: boolean };

/** Shared foundation for an input field + candidate list (listbox). Used only inside the public components (Autocomplete / Combobox / MultiSelect). */
export type ComboCoreProps = {
  /** Unique class added to the outer div (in addition to rgu-combo). */
  variant: string;
  label?: ReactNode;
  options: ComboOption[];
  /** Text of the input field (owned by the caller). */
  query: string;
  onQueryChange: (query: string) => void;
  /** Selected value (used for aria-selected). */
  selected: string[];
  multiple?: boolean;
  /** Whether to automatically highlight the first enabled candidate when filtering by input. */
  autoHighlight?: boolean;
  /** What to show when filtering yields 0 results (nothing is shown if omitted). */
  emptyText?: ReactNode;
  /** When a candidate is chosen. */
  onPick: (option: ComboOption) => void;
  /** When Enter is pressed with no highlighted candidate. */
  onEnterFree?: (query: string) => void;
  /** When Backspace is pressed with the input field still empty. */
  onBackspaceEmpty?: () => void;
  /** When focus leaves the component. */
  onLeave?: () => void;
  /** Element placed before the input field (inside the same frame). */
  prefix?: ReactNode;
  className?: string;
  disabled?: boolean;
} & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'onChange' | 'className' | 'disabled' | 'prefix' | 'children'
>;

/** Props accepted in common by the public components (excluding those specific to the foundation). */
export type ComboPublicProps = Omit<
  ComboCoreProps,
  | 'variant'
  | 'options'
  | 'query'
  | 'onQueryChange'
  | 'selected'
  | 'onPick'
  | 'emptyText'
  | 'multiple'
  | 'autoHighlight'
  | 'prefix'
  | 'onEnterFree'
  | 'onBackspaceEmpty'
  | 'onLeave'
>;

/**
 * State that aligns the input field's text with the selected item's display name.
 * Always aligns when the selected value changes. When the display name changes while the selected value stays the same (e.g. candidates arrive later),
 * aligns only if the user is not typing (never erases text being typed).
 */
export function useSyncedQuery(current: string, shown: string) {
  const [query, setQuery] = useState(shown);
  const editing = useRef(false);
  const prevCurrent = useRef(current);
  useEffect(() => {
    const changed = prevCurrent.current !== current;
    prevCurrent.current = current;
    if (changed) editing.current = false;
    if (changed || !editing.current) setQuery(shown);
  }, [current, shown]);
  return {
    query,
    /** A change caused by user input (treated as typing from then until commit or blur). */
    type: (text: string) => {
      editing.current = true;
      setQuery(text);
    },
    /** A change caused by commit or blur (ends the typing state). */
    settle: (text: string) => {
      editing.current = false;
      setQuery(text);
    },
  };
}

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

const matches = (options: ComboOption[], text: string) => {
  const needle = text.trim().toLowerCase();
  return needle ? options.filter((o) => o.label.toLowerCase().includes(needle)) : options;
};

export function ComboCore({
  variant,
  label,
  options,
  query,
  onQueryChange,
  selected,
  multiple,
  autoHighlight,
  emptyText,
  onPick,
  onEnterFree,
  onBackspaceEmpty,
  onLeave,
  prefix,
  className,
  disabled,
  id,
  onKeyDown,
  onClick,
  ...rest
}: ComboCoreProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const listId = `${fieldId}-list`;
  const [open, setOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [active, setActive] = useState(-1);

  // Filter only once the user has typed (avoids collapsing candidates to one item because of the committed display text)
  const visible = dirty ? matches(options, query) : options;
  const activeOption = active >= 0 ? visible[active] : undefined;

  const firstEnabled = (list: ComboOption[]) => list.findIndex((o) => !o.disabled);

  // Skip disabled items. Stops at the ends (same as Menu).
  const move = (step: 1 | -1) => {
    const start = active === -1 ? (step === 1 ? 0 : visible.length - 1) : active + step;
    for (let i = start; i >= 0 && i < visible.length; i += step) {
      if (!visible[i]?.disabled) {
        setActive(i);
        return;
      }
    }
  };

  const close = () => {
    setOpen(false);
    setActive(-1);
    setDirty(false);
  };

  const pick = (option: ComboOption) => {
    if (option.disabled) return;
    onPick(option);
    if (multiple) {
      setDirty(false);
      // When filtering is cleared the candidate order changes, so rebuild the highlight position too
      setActive(autoHighlight ? firstEnabled(options) : -1);
    } else {
      close();
    }
  };

  const handleChange = (text: string) => {
    onQueryChange(text);
    setDirty(true);
    setOpen(true);
    setActive(autoHighlight ? firstEnabled(matches(options, text)) : -1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter') {
      if (open && activeOption && !activeOption.disabled) {
        event.preventDefault();
        pick(activeOption);
      } else if (onEnterFree) {
        event.preventDefault();
        onEnterFree(query);
        close();
      }
    } else if (event.key === 'Escape') {
      if (open) {
        event.preventDefault();
        close();
      }
    } else if (event.key === 'Backspace' && query === '' && onBackspaceEmpty) {
      onBackspaceEmpty();
    }
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    close();
    onLeave?.();
  };

  const classes = ['rgu-combo', variant, className].filter(Boolean).join(' ');
  const showList = open && visible.length > 0;
  const showEmpty = open && visible.length === 0 && has(emptyText);

  return (
    <div className={classes} onBlur={handleBlur}>
      {has(label) && (
        <label htmlFor={fieldId} className="rgu-combo__label">
          {label}
        </label>
      )}
      <div className="rgu-combo__field" data-disabled={disabled ? '' : undefined}>
        {prefix}
        <input
          {...rest}
          id={fieldId}
          type="text"
          role="combobox"
          autoComplete="off"
          className="rgu-combo__input"
          disabled={disabled}
          value={query}
          aria-expanded={showList || showEmpty}
          aria-autocomplete="list"
          aria-controls={showList ? listId : undefined}
          aria-activedescendant={showList && active >= 0 ? `${fieldId}-opt-${active}` : undefined}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onClick={(event) => {
            onClick?.(event);
            if (!disabled) setOpen(true);
          }}
        />
      </div>
      {showList && (
        <ul id={listId} role="listbox" aria-multiselectable={multiple ? true : undefined} className="rgu-combo__list">
          {visible.map((option, index) => (
            <li
              key={option.value}
              id={`${fieldId}-opt-${index}`}
              role="option"
              aria-selected={selected.includes(option.value)}
              aria-disabled={option.disabled ? true : undefined}
              data-active={index === active ? '' : undefined}
              className="rgu-combo__option"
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
      )}
      {showEmpty && (
        <div role="status" className="rgu-combo__empty">
          {emptyText}
        </div>
      )}
    </div>
  );
}
