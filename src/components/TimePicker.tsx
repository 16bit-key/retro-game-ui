import { useId, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import { pad } from './dateUtils';

export type TimePickerProps = {
  /** 'HH:MM' (24-hour). When given, controlled mode. null means unselected. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with 'HH:MM' when an hour or minute is chosen (if only one is unselected, it is filled with 00). */
  onValueChange?: (value: string) => void;
  /** Minute step (default 1. A value that divides 60). */
  minuteStep?: number;
  /** Column headings (default is "時" and "分", i.e. hour and minute). */
  hourLabel?: string;
  minuteLabel?: string;
  label?: ReactNode;
  disabled?: boolean;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'children'>;

const parseTime = (text: string | null | undefined): { h: number; m: number } | null => {
  const match = /^(\d{2}):(\d{2})$/.exec(text ?? '');
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return h < 24 && m < 60 ? { h, m } : null;
};

type ColumnProps = {
  id: string;
  label: string;
  values: number[];
  selected: number | null;
  disabled: boolean;
  onPick: (value: number) => void;
  /** Hand focus to the adjacent column (-1 left, 1 right). */
  onSide: (direction: -1 | 1) => void;
};

/** One column. As a listbox, the selection follows the arrow keys (selection-follows-focus). */
function Column({ id, label, values, selected, disabled, onPick, onSide }: ColumnProps) {
  const ref = useRef<HTMLUListElement>(null);
  const stop = selected !== null && values.includes(selected) ? selected : values[0];

  const handleKeyDown = (index: number) => (event: KeyboardEvent<HTMLLIElement>) => {
    if (disabled) return;
    let target: number | undefined;
    switch (event.key) {
      case 'ArrowUp':
        target = index - 1;
        break;
      case 'ArrowDown':
        target = index + 1;
        break;
      case 'Home':
        target = 0;
        break;
      case 'End':
        target = values.length - 1;
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
        event.preventDefault();
        onSide(event.key === 'ArrowLeft' ? -1 : 1);
        return;
      default:
        return;
    }
    event.preventDefault();
    if (target < 0 || target >= values.length) return;
    onPick(values[target]!);
    ref.current?.querySelectorAll<HTMLElement>('[role="option"]')[target]?.focus();
  };

  return (
    <ul ref={ref} id={id} role="listbox" aria-label={label} className="rgu-timepicker__column" data-column>
      {values.map((v, i) => (
        <li
          key={v}
          role="option"
          className="rgu-timepicker__option"
          tabIndex={disabled ? -1 : v === stop ? 0 : -1}
          aria-selected={v === selected}
          aria-disabled={disabled ? true : undefined}
          onClick={() => !disabled && onPick(v)}
          onKeyDown={handleKeyDown(i)}
        >
          {pad(v)}
        </li>
      ))}
    </ul>
  );
}

/** Time picker. Column lists for hour and minute. Within a column use ↑↓ / Home / End, and move between columns with ←→ (the selection follows). */
export function TimePicker({
  value,
  defaultValue,
  onValueChange,
  minuteStep = 1,
  hourLabel = '時',
  minuteLabel = '分',
  label,
  disabled = false,
  className,
  id,
  ...rest
}: TimePickerProps) {
  const generated = useId();
  const baseId = id ?? generated;
  const labelId = `${baseId}-label`;
  const rootRef = useRef<HTMLDivElement>(null);
  const [inner, setInner] = useState<string | null>(defaultValue ?? null);
  const current = parseTime(value !== undefined ? value : inner);

  const step = minuteStep > 0 && 60 % minuteStep === 0 ? minuteStep : 1;
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 60 / step }, (_, i) => i * step);

  const commit = (h: number, m: number) => {
    const next = `${pad(h)}:${pad(m)}`;
    if (value === undefined) setInner(next);
    if (next !== `${pad(current?.h ?? -1)}:${pad(current?.m ?? -1)}`) onValueChange?.(next);
  };

  const focusColumn = (index: number) => {
    const column = rootRef.current?.querySelectorAll<HTMLElement>('[data-column]')[index];
    (column?.querySelector('[tabindex="0"]') as HTMLElement | null)?.focus();
  };

  const hasLabel = label !== undefined && label !== null && label !== false && label !== '';

  return (
    <div
      {...rest}
      ref={rootRef}
      id={baseId}
      role="group"
      aria-labelledby={hasLabel ? labelId : undefined}
      className={['rgu-timepicker', className].filter(Boolean).join(' ')}
      data-disabled={disabled ? 'true' : undefined}
    >
      {hasLabel && (
        <span id={labelId} className="rgu-timepicker__label">
          {label}
        </span>
      )}
      <div className="rgu-timepicker__columns">
        <Column
          id={`${baseId}-hour`}
          label={hourLabel}
          values={hours}
          selected={current?.h ?? null}
          disabled={disabled}
          onPick={(h) => commit(h, current?.m ?? 0)}
          onSide={(d) => d === 1 && focusColumn(1)}
        />
        <Column
          id={`${baseId}-minute`}
          label={minuteLabel}
          values={minutes}
          selected={current ? current.m : null}
          disabled={disabled}
          onPick={(m) => commit(current?.h ?? 0, m)}
          onSide={(d) => d === -1 && focusColumn(0)}
        />
      </div>
    </div>
  );
}
