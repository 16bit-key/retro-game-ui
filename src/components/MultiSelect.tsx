import { useState } from 'react';
import type { ReactNode } from 'react';
import { ComboCore } from './ComboCore';
import { Icon } from './Icon';
import type { ComboOption, ComboPublicProps } from './ComboCore';

export type MultiSelectOption = ComboOption;

export type MultiSelectProps = {
  options: MultiSelectOption[];
  /** When given, controlled mode (array of selected values). */
  value?: string[];
  /** Initial selection in uncontrolled mode. */
  defaultValue?: string[];
  /** Called when the selection grows or shrinks (option, removing a chip, Backspace). */
  onValueChange?: (value: string[]) => void;
  /** Shown when filtering yields 0 results. */
  emptyText?: ReactNode;
  /** Accessible name of a chip's remove button (becomes "<this> <item name>"). */
  removeLabel?: string;
} & ComboPublicProps;

const EMPTY: string[] = [];

/** Input for choosing multiple options. The chosen values are lined up as chips inside the input, and can be added or removed while searching. */
export function MultiSelect({
  options,
  value,
  defaultValue = EMPTY,
  onValueChange,
  emptyText = '該当なし',
  removeLabel = '削除',
  disabled,
  ...rest
}: MultiSelectProps) {
  const [inner, setInner] = useState(defaultValue);
  const [query, setQuery] = useState('');
  const current = value !== undefined ? value : inner;

  const change = (next: string[]) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };
  const remove = (v: string) => change(current.filter((x) => x !== v));
  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? v;

  const chips =
    current.length > 0 ? (
      <ul className="rgu-multiselect__chips">
        {current.map((v) => (
          <li key={v} className="rgu-multiselect__chip">
            <span>{labelOf(v)}</span>
            <button
              type="button"
              className="rgu-multiselect__remove"
              aria-label={`${removeLabel} ${labelOf(v)}`}
              disabled={disabled}
              tabIndex={-1}
              onClick={() => remove(v)}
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
      variant="rgu-multiselect"
      disabled={disabled}
      options={options}
      query={query}
      onQueryChange={setQuery}
      selected={current}
      multiple
      autoHighlight
      emptyText={emptyText}
      prefix={chips}
      onPick={(option) => {
        setQuery('');
        change(current.includes(option.value) ? current.filter((x) => x !== option.value) : [...current, option.value]);
      }}
      onBackspaceEmpty={() => {
        const last = current[current.length - 1];
        if (last !== undefined) remove(last);
      }}
      onLeave={() => setQuery('')}
    />
  );
}
