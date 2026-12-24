import { useState } from 'react';
import type { ReactNode } from 'react';
import { ComboCore, useSyncedQuery } from './ComboCore';
import type { ComboOption, ComboPublicProps } from './ComboCore';

export type ComboboxOption = ComboOption;

export type ComboboxProps = {
  options: ComboboxOption[];
  /** When given, controlled mode. The option's value when an option is chosen, or the typed text itself for free input. */
  value?: string;
  /** Initial value in uncontrolled mode. */
  defaultValue?: string;
  /** Called on commit (choosing an option, Enter, or losing focus). */
  onValueChange?: (value: string) => void;
  /** Shown when filtering yields 0 results. */
  emptyText?: ReactNode;
} & ComboPublicProps;

/** Input that lets you either pick from the options or type and commit a value that is not among them. */
export function Combobox({
  options,
  value,
  defaultValue = '',
  onValueChange,
  emptyText = '候補なし（Enter で確定）',
  ...rest
}: ComboboxProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value !== undefined ? value : inner;
  const display = (v: string) => options.find((o) => o.value === v)?.label ?? v;
  // When the selected value or the selected display name changes, sync the display (including when options arrive later; typed text is not erased)
  const { query, type, settle } = useSyncedQuery(current, display(current));

  const commit = (next: string) => {
    if (next !== current) {
      if (value === undefined) setInner(next);
      onValueChange?.(next);
    }
    settle(display(next));
  };

  // If the typed text matches an option's display name, commit it as that option's value
  const commitText = (text: string) => {
    const trimmed = text.trim();
    commit(options.find((o) => o.label === trimmed)?.value ?? trimmed);
  };

  return (
    <ComboCore
      {...rest}
      variant="rgu-combobox"
      options={options}
      query={query}
      onQueryChange={type}
      selected={current ? [current] : []}
      emptyText={emptyText}
      onPick={(option) => commit(option.value)}
      onEnterFree={commitText}
      onLeave={() => commitText(query)}
    />
  );
}
