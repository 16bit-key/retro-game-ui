import { useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Chip } from './Chip';

export type ChipGroupOption = { value: string; label: ReactNode; disabled?: boolean };

export type ChipGroupProps = {
  options: ChipGroupOption[];
  /** When given, controlled mode (array of selected values; the consumer owns it). */
  value?: string[];
  /** Initial selection in uncontrolled mode. */
  defaultValue?: string[];
  /** Called when the selection changes (passed in the order of options). */
  onValueChange?: (value: string[]) => void;
  /** Disable the whole group. */
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>;

const EMPTY: string[] = [];

/** Manages a row of Chips and multiple selection. Each Chip expresses selection with aria-pressed (role=group). */
export function ChipGroup({
  options,
  value,
  defaultValue = EMPTY,
  onValueChange,
  disabled = false,
  className,
  ...rest
}: ChipGroupProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value !== undefined ? value : inner;
  const classes = ['rgu-chipgroup', className].filter(Boolean).join(' ');

  const toggle = (optionValue: string, on: boolean) => {
    const next = options.map((o) => o.value).filter((v) => (v === optionValue ? on : current.includes(v)));
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  return (
    <div {...rest} role="group" className={classes}>
      {options.map((option) => (
        <Chip
          key={option.value}
          selected={current.includes(option.value)}
          disabled={disabled || option.disabled}
          onSelectedChange={(on) => toggle(option.value, on)}
        >
          {option.label}
        </Chip>
      ))}
    </div>
  );
}
