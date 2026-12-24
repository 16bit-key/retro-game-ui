import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode, TextareaHTMLAttributes } from 'react';

export type MentionOption = { value: string; label: string; disabled?: boolean };

/** Record of a committed mention. text.slice(start, end) corresponds to "@display name". */
export type MentionEntry = { value: string; label: string; start: number; end: number };

export type MentionsValue = { text: string; mentions: MentionEntry[] };

export type MentionsProps = {
  label?: ReactNode;
  options: MentionOption[];
  /** When given, controlled mode. */
  value?: MentionsValue;
  /** Initial value in uncontrolled mode. */
  defaultValue?: MentionsValue;
  /** Called on every text edit and every mention commit. */
  onValueChange?: (value: MentionsValue) => void;
  /** Symbol that triggers the suggestions (default is @). */
  trigger?: string;
  /** Shown when filtering yields 0 results. */
  emptyText?: ReactNode;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'defaultValue' | 'onChange'>;

const EMPTY: MentionsValue = { text: '', mentions: [] };
const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/**
 * When the text changes from prev to next, keep the committed-position records in sync (drop the ones touched by the edit).
 * @internal
 */
export function shiftMentions(prev: string, next: string, mentions: MentionEntry[]): MentionEntry[] {
  if (prev === next) return mentions;
  let head = 0;
  const limit = Math.min(prev.length, next.length);
  while (head < limit && prev[head] === next[head]) head++;
  let tail = 0;
  while (tail < limit - head && prev[prev.length - 1 - tail] === next[next.length - 1 - tail]) tail++;
  const removedEnd = prev.length - tail;
  const delta = next.length - prev.length;
  const result: MentionEntry[] = [];
  for (const m of mentions) {
    if (m.end <= head) result.push(m);
    else if (m.start >= removedEnd) result.push({ ...m, start: m.start + delta, end: m.end + delta });
  }
  return result;
}

/** Finds the filter text from just after the trigger symbol up to the caret (null if none). */
function findQuery(text: string, caret: number, trigger: string): { start: number; query: string } | null {
  for (let i = caret - trigger.length; i >= 0; i--) {
    if (text.startsWith(trigger, i)) {
      const before = i === 0 ? '' : text[i - 1]!;
      if (before !== '' && !/\s/.test(before)) return null;
      return { start: i, query: text.slice(i + trigger.length, caret) };
    }
    if (/\s/.test(text[i]!)) return null;
  }
  return null;
}

/** Input for multi-line text that shows suggestions when @ is typed and commits them as mentions. The value is held as a string plus records of committed positions. */
export function Mentions({
  label,
  options,
  value,
  defaultValue = EMPTY,
  onValueChange,
  trigger = '@',
  emptyText = '該当なし',
  id,
  className,
  disabled,
  onKeyDown,
  onBlur,
  ...rest
}: MentionsProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const listId = `${fieldId}-list`;
  const [inner, setInner] = useState(defaultValue);
  const current = value !== undefined ? value : inner;
  const [caret, setCaret] = useState(0);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const pendingCaret = useRef<number | null>(null);

  const found = open ? findQuery(current.text, caret, trigger) : null;
  const needle = found?.query.toLowerCase() ?? '';
  const visible = found ? options.filter((o) => o.label.toLowerCase().includes(needle)) : [];
  const showList = found !== null && visible.length > 0;
  const showEmpty = found !== null && visible.length === 0;

  // Right after a commit, put the caret back once the controlled-mode re-render is done
  useLayoutEffect(() => {
    if (pendingCaret.current !== null && areaRef.current) {
      const at = pendingCaret.current;
      pendingCaret.current = null;
      areaRef.current.setSelectionRange(at, at);
    }
  });

  const change = (next: MentionsValue) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const firstEnabled = (list: MentionOption[]) => list.findIndex((o) => !o.disabled);

  const syncCaret = (el: HTMLTextAreaElement, text: string, shouldOpen: boolean) => {
    const at = el.selectionStart ?? text.length;
    setCaret(at);
    const hit = findQuery(text, at, trigger);
    setOpen(shouldOpen && hit !== null);
    if (hit) {
      const list = options.filter((o) => o.label.toLowerCase().includes(hit.query.toLowerCase()));
      setActive(firstEnabled(list));
    } else {
      setActive(-1);
    }
  };

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const pick = (option: MentionOption) => {
    if (!found || option.disabled) return;
    const inserted = `${trigger}${option.label}`;
    const before = current.text.slice(0, found.start);
    const after = current.text.slice(caret);
    // Add a separating space unless the next character is whitespace
    const gap = after === '' || !/^\s/.test(after) ? ' ' : '';
    const text = `${before}${inserted}${gap}${after}`;
    const shifted = shiftMentions(current.text, text, current.mentions);
    const entry: MentionEntry = {
      value: option.value,
      label: option.label,
      start: found.start,
      end: found.start + inserted.length,
    };
    const mentions = [...shifted.filter((m) => m.end <= entry.start || m.start >= entry.end), entry].sort(
      (a, b) => a.start - b.start,
    );
    pendingCaret.current = entry.end + (gap ? 1 : 0);
    setCaret(pendingCaret.current);
    close();
    change({ text, mentions });
  };

  const move = (step: 1 | -1) => {
    const start = active === -1 ? (step === 1 ? 0 : visible.length - 1) : active + step;
    for (let i = start; i >= 0 && i < visible.length; i += step) {
      if (!visible[i]?.disabled) {
        setActive(i);
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !showList) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if ((event.key === 'Enter' || event.key === 'Tab') && active >= 0 && visible[active]) {
      event.preventDefault();
      pick(visible[active]!);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  };

  const classes = ['rgu-input', 'rgu-textarea', 'rgu-mentions', className].filter(Boolean).join(' ');

  return (
    <div className={classes}>
      {has(label) && (
        <label htmlFor={fieldId} className="rgu-input__label">
          {label}
        </label>
      )}
      <textarea
        {...rest}
        ref={areaRef}
        id={fieldId}
        role="combobox"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-expanded={showList || showEmpty}
        aria-controls={showList ? listId : undefined}
        aria-activedescendant={showList && active >= 0 ? `${fieldId}-opt-${active}` : undefined}
        className="rgu-input__field rgu-textarea__field rgu-mentions__field"
        disabled={disabled}
        value={current.text}
        onChange={(event) => {
          const text = event.target.value;
          change({ text, mentions: shiftMentions(current.text, text, current.mentions) });
          syncCaret(event.target, text, true);
        }}
        onKeyDown={handleKeyDown}
        // Keep the suggestion open/close state in sync even when only the caret moves (arrow keys, clicks)
        onKeyUp={(event) => {
          if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
            syncCaret(event.currentTarget, current.text, open);
          }
        }}
        onClick={(event) => syncCaret(event.currentTarget, current.text, open)}
        onBlur={(event) => {
          onBlur?.(event);
          close();
        }}
      />
      {showList && (
        <ul id={listId} role="listbox" className="rgu-combo__list">
          {visible.map((option, index) => (
            <li
              key={option.value}
              id={`${fieldId}-opt-${index}`}
              role="option"
              aria-selected={current.mentions.some((m) => m.value === option.value)}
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
