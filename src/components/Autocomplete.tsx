import { useState } from 'react';
import type { ReactNode } from 'react';
import { ComboCore, useSyncedQuery } from './ComboCore';
import type { ComboOption, ComboPublicProps } from './ComboCore';

export type AutocompleteOption = ComboOption;

export type AutocompleteProps = {
  options: AutocompleteOption[];
  /** When set, controlled mode (the value of the chosen candidate; empty string when nothing is selected). */
  value?: string;
  /** Initial selection in uncontrolled mode. */
  defaultValue?: string;
  /** Called when a candidate is chosen, or when the input is emptied and the selection is cleared. */
  onValueChange?: (value: string) => void;
  /** Display when filtering yields 0 results. */
  emptyText?: ReactNode;
} & ComboPublicProps;

/** An input field that filters candidates as you type and picks one of them. Text not among the candidates is not committed, and on leaving, the display returns to the selected item. */
export function Autocomplete({
  options,
  value,
  defaultValue = '',
  onValueChange,
  emptyText = '該当なし',
  ...rest
}: AutocompleteProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value !== undefined ? value : inner;
  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? '';
  // Sync the display when the selected value or the selected item's display name changes (including when candidates arrive later; text being typed is not erased)
  const { query, type, settle } = useSyncedQuery(current, labelOf(current));

  const change = (next: string) => {
    if (next === current) return;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  return (
    <ComboCore
      {...rest}
      variant="rgu-autocomplete"
      options={options}
      query={query}
      onQueryChange={(text) => {
        type(text);
        if (text === '') change('');
      }}
      selected={current ? [current] : []}
      autoHighlight
      emptyText={emptyText}
      onPick={(option) => {
        settle(option.label);
        change(option.value);
      }}
      onLeave={() => settle(labelOf(current))}
    />
  );
}
