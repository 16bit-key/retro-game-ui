import { useId, useState } from 'react';
import type { ChangeEvent, InputHTMLAttributes, KeyboardEvent, ReactNode } from 'react';

export type SuggestionItem = {
  value: string;
  label: ReactNode;
  /** Supplementary text added to the right of a candidate (command description, etc.). */
  description?: ReactNode;
  disabled?: boolean;
  /** String used for filtering. If omitted, value. */
  keywords?: string;
};

export type SuggestionProps = {
  label?: ReactNode;
  items: SuggestionItem[];
  /** When set, controlled mode (the consumer owns the input text). */
  value?: string;
  /** Initial value in uncontrolled mode. */
  defaultValue?: string;
  /** Called when the input text changes (typing, committing a candidate). */
  onValueChange?: (value: string) => void;
  /** Called when a candidate is committed. */
  onSelect?: (item: SuggestionItem) => void;
  /** Symbol that summons candidates (default /). Opens only when it is at the start of the input. */
  trigger?: string;
  /** Display when filtering yields 0 results. */
  emptyText?: ReactNode;
  /** When set, shows the error state and links the message to the input field. */
  error?: ReactNode;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'onSelect'>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** When the input is only "a leading trigger symbol + characters without whitespace", returns that filter text (null otherwise). */
function findQuery(text: string, trigger: string): string | null {
  if (!text.startsWith(trigger)) return null;
  const query = text.slice(trigger.length);
  return /\s/.test(query) ? null : query;
}

const matches = (items: SuggestionItem[], query: string) => {
  const needle = query.toLowerCase();
  return items.filter((it) => (it.keywords ?? it.value).toLowerCase().includes(needle));
};

/** An input field where typing / at the start opens quick-command candidates, which are chosen with the arrow keys and committed. */
export function Suggestion({
  label,
  items,
  value,
  defaultValue = '',
  onValueChange,
  onSelect,
  trigger = '/',
  emptyText = '該当なし',
  error,
  id,
  className,
  disabled,
  onKeyDown,
  onBlur,
  ...rest
}: SuggestionProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const listId = `${fieldId}-list`;
  const errorId = `${fieldId}-error`;
  const [inner, setInner] = useState(defaultValue);
  const text = value !== undefined ? value : inner;
  // After closing (Esc, blur, commit), do not reopen until the next keystroke (by design, merely returning focus does not open it)
  const [dismissed, setDismissed] = useState(false);
  const [active, setActive] = useState(-1);

  const query = disabled || dismissed ? null : findQuery(text, trigger);
  const visible = query === null ? [] : matches(items, query);
  const showList = query !== null && visible.length > 0;
  const showEmpty = query !== null && visible.length === 0;
  const activeIndex = showList && active >= 0 && active < visible.length ? active : -1;

  const change = (next: string) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const close = () => {
    setDismissed(true);
    setActive(-1);
  };

  const pick = (item: SuggestionItem) => {
    if (item.disabled) return;
    close();
    change(`${trigger}${item.value} `);
    onSelect?.(item);
  };

  // Skip disabled items. Stops at the ends (does not loop).
  const move = (step: 1 | -1) => {
    const start = activeIndex === -1 ? (step === 1 ? 0 : visible.length - 1) : activeIndex + step;
    for (let i = start; i >= 0 && i < visible.length; i += step) {
      if (!visible[i]?.disabled) {
        setActive(i);
        return;
      }
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    change(next);
    setDismissed(false);
    const q = findQuery(next, trigger);
    setActive(q === null ? -1 : matches(items, q).findIndex((it) => !it.disabled));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !showList) return;
    // During IME composition, do not use Enter / Tab that commits the conversion or candidate movement for candidate operations (keyCode 229 is for Safari)
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if ((event.key === 'Enter' || event.key === 'Tab') && activeIndex >= 0) {
      event.preventDefault();
      pick(visible[activeIndex]!);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  };

  const hasError = has(error);
  const describedBy =
    [rest['aria-describedby'], hasError ? errorId : undefined].filter(Boolean).join(' ') || undefined;
  const classes = ['rgu-input', 'rgu-suggestion', className].filter(Boolean).join(' ');

  return (
    <div className={classes}>
      {has(label) && (
        <label htmlFor={fieldId} className="rgu-input__label">
          {label}
        </label>
      )}
      <input
        {...rest}
        id={fieldId}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-expanded={showList || showEmpty}
        aria-controls={showList ? listId : undefined}
        aria-activedescendant={activeIndex >= 0 ? `${fieldId}-opt-${activeIndex}` : undefined}
        aria-invalid={hasError ? true : rest['aria-invalid']}
        aria-describedby={describedBy}
        className="rgu-input__field rgu-suggestion__field"
        disabled={disabled}
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={(event) => {
          onBlur?.(event);
          close();
        }}
      />
      {showList && (
        <ul id={listId} role="listbox" className="rgu-combo__list">
          {visible.map((item, index) => (
            <li
              key={item.value}
              id={`${fieldId}-opt-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              aria-disabled={item.disabled ? true : undefined}
              data-active={index === activeIndex ? '' : undefined}
              className="rgu-combo__option rgu-suggestion__option"
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => {
                if (!item.disabled) setActive(index);
              }}
              onClick={() => pick(item)}
            >
              <span className="rgu-suggestion__label">{item.label}</span>
              {has(item.description) && <span className="rgu-suggestion__description">{item.description}</span>}
            </li>
          ))}
        </ul>
      )}
      {showEmpty && (
        <div role="status" className="rgu-combo__empty">
          {emptyText}
        </div>
      )}
      {hasError && (
        <p id={errorId} className="rgu-input__error">
          {error}
        </p>
      )}
    </div>
  );
}
