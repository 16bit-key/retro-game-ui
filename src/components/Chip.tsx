import { useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type ChipProps = {
  /** When given, the selected state in controlled mode (it becomes selectable). */
  selected?: boolean;
  /** Initial selection in uncontrolled mode (it becomes selectable). */
  defaultSelected?: boolean;
  /** Called when the selected state changes (click). When passed, it becomes selectable. */
  onSelectedChange?: (selected: boolean) => void;
  /** When passed, shows a remove button, and is called when it is pressed. */
  onRemove?: () => void;
  /** Prefix of the remove button's accessible name (becomes "<this> <label>"). */
  removeLabel?: string;
  /** Label string used for the remove button's accessible name (for when children is not a string). */
  label?: string;
  disabled?: boolean;
  children?: ReactNode;
} & Omit<HTMLAttributes<HTMLSpanElement>, 'onChange'>;

/** Small piece of information. Has a selectable form (aria-pressed; a check symbol when selected) and a form with a remove button. */
export function Chip({
  selected,
  defaultSelected,
  onSelectedChange,
  onRemove,
  removeLabel = '削除',
  label,
  disabled = false,
  className,
  children,
  ...rest
}: ChipProps) {
  const [inner, setInner] = useState(defaultSelected ?? false);
  const selectable = selected !== undefined || defaultSelected !== undefined || onSelectedChange !== undefined;
  const current = selected !== undefined ? selected : inner;
  const classes = ['rgu-chip', current && selectable ? 'rgu-chip--selected' : null, className].filter(Boolean).join(' ');
  const name = label ?? (typeof children === 'string' ? children : '');

  const toggle = () => {
    if (selected === undefined) setInner(!current);
    onSelectedChange?.(!current);
  };

  return (
    <span {...rest} className={classes} aria-disabled={disabled ? true : undefined}>
      {selectable ? (
        <button type="button" className="rgu-chip__body" aria-pressed={current} disabled={disabled} onClick={toggle}>
          {children}
        </button>
      ) : (
        <span className="rgu-chip__body">{children}</span>
      )}
      {onRemove ? (
        <button
          type="button"
          className="rgu-chip__remove"
          aria-label={name ? `${removeLabel} ${name}` : removeLabel}
          disabled={disabled}
          onClick={onRemove}
        >
          ×
        </button>
      ) : null}
    </span>
  );
}
