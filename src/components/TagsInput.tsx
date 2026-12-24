import { useState } from 'react';
import type { ReactNode } from 'react';
import { ComboCore } from './ComboCore';
import { Icon } from './Icon';
import type { ComboOption, ComboPublicProps } from './ComboCore';

export type TagsInputOption = ComboOption;

export type TagsInputProps = {
  /** When set, controlled mode (the array of tags). */
  value?: string[];
  /** Initial tags in uncontrolled mode. */
  defaultValue?: string[];
  /** Called when tags are added or removed (commit, chip removal, Backspace). */
  onValueChange?: (value: string[]) => void;
  /** Optional candidates. If present, they are filtered and offered according to the input (already-selected ones are not shown). Text not among the candidates can also be committed freely. */
  options?: TagsInputOption[];
  /** Display when filtering yields 0 results (used only when there are candidates; nothing is shown if omitted). */
  emptyText?: ReactNode;
  /** Whether to allow duplicate tags. */
  allowDuplicates?: boolean;
  /** Accessible name of the chip's remove button (becomes "<this> <tag name>"). */
  removeLabel?: string;
} & ComboPublicProps;

const EMPTY: string[] = [];
const NO_OPTIONS: TagsInputOption[] = [];

/** An input field that accumulates tags from free input. Commit with Enter / comma, and remove with a chip's remove button or Backspace. */
export function TagsInput({
  value,
  defaultValue = EMPTY,
  onValueChange,
  options = NO_OPTIONS,
  emptyText,
  allowDuplicates = false,
  removeLabel = '削除',
  disabled,
  ...rest
}: TagsInputProps) {
  const [inner, setInner] = useState(defaultValue);
  const [query, setQuery] = useState('');
  const current = value !== undefined ? value : inner;

  const change = (next: string[]) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  /** Adds a sequence of strings in order (empty ones are discarded; duplicates follow the setting). */
  const add = (texts: string[]) => {
    let next = current;
    for (const raw of texts) {
      const text = raw.trim();
      if (text === '') continue;
      if (!allowDuplicates && next.includes(text)) continue;
      next = [...next, text];
    }
    if (next !== current) change(next);
  };

  const remove = (index: number) => change(current.filter((_, i) => i !== index));
  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? v;

  // Do not show already-selected candidates (keep showing them when duplicates are allowed)
  const shown = allowDuplicates ? options : options.filter((o) => !current.includes(o.value));

  const chips =
    current.length > 0 ? (
      <ul className="rgu-tagsinput__chips">
        {current.map((v, index) => (
          <li key={`${v}-${index}`} className="rgu-tagsinput__chip">
            <span>{labelOf(v)}</span>
            <button
              type="button"
              className="rgu-tagsinput__remove"
              aria-label={`${removeLabel} ${labelOf(v)}`}
              disabled={disabled}
              tabIndex={-1}
              onClick={() => remove(index)}
            >
              <Icon name="close" />
            </button>
          </li>
        ))}
      </ul>
    ) : undefined;

  return (
    <ComboCore
      {...rest}
      variant="rgu-tagsinput"
      disabled={disabled}
      options={shown}
      query={query}
      onQueryChange={(text) => {
        // Commit up to the comma (including from pasting) and leave the rest in the input field
        if (text.includes(',')) {
          const parts = text.split(',');
          add(parts.slice(0, -1));
          setQuery(parts[parts.length - 1] ?? '');
        } else {
          setQuery(text);
        }
      }}
      selected={EMPTY}
      emptyText={emptyText}
      prefix={chips}
      onPick={(option) => {
        setQuery('');
        add([option.value]);
      }}
      onEnterFree={(text) => {
        add([text]);
        setQuery('');
      }}
      onBackspaceEmpty={() => {
        if (current.length > 0) remove(current.length - 1);
      }}
    />
  );
}
