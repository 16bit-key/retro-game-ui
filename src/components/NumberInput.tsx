import { useId, useState } from 'react';
import type { InputHTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import { Icon } from './Icon';

export type NumberInputProps = {
  label?: ReactNode;
  /** When given, shows the error state and links the message to the input. */
  error?: ReactNode;
  /** When given, controlled mode (null is an empty field). */
  value?: number | null;
  /** Initial value in uncontrolled mode. */
  defaultValue?: number | null;
  /** Called when the value changes (typing, increment/decrement, key operation). An empty field is null. */
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
} & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'role' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step'
>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

const decimals = (n: number) => {
  const text = String(n);
  const dot = text.indexOf('.');
  return dot === -1 ? 0 : text.length - dot - 1;
};

/** Number input in Input style (with increment / decrement buttons). Up/down keys change by ±step, PageUp/PageDown by ±10 step, Home/End jump to min / max. */
export function NumberInput({
  label,
  error,
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  step = 1,
  id,
  className,
  disabled,
  readOnly,
  onBlur,
  onKeyDown,
  ...rest
}: NumberInputProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const errorId = `${fieldId}-error`;
  const hasError = has(error);
  const describedBy = [rest['aria-describedby'], hasError ? errorId : undefined].filter(Boolean).join(' ') || undefined;
  const [inner, setInner] = useState<number | null>(defaultValue);
  // String being typed (keeps in-progress states that are not yet a valid number, such as "-" or "1."). When null, the display is built from the value.
  const [draft, setDraft] = useState<string | null>(null);
  const current = value !== undefined ? value : inner;
  const classes = ['rgu-number-input', className].filter(Boolean).join(' ');
  const editable = !disabled && !readOnly;

  const clamp = (n: number) => {
    const lo = min ?? -Infinity;
    const hi = max ?? Infinity;
    const places = Math.max(decimals(step), min !== undefined ? decimals(min) : 0, decimals(n));
    return Math.min(hi, Math.max(lo, Number(n.toFixed(Math.min(places, 10)))));
  };

  const commit = (next: number | null) => {
    if (next === current) return;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const stepBy = (amount: number) => {
    setDraft(null);
    const base = current ?? (min !== undefined && min > 0 ? min - amount : 0);
    commit(clamp(base + amount));
  };

  const handleChange = (text: string) => {
    setDraft(text);
    const trimmed = text.trim();
    if (trimmed === '') return commit(null);
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed)) commit(clamp(parsed));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !editable) return;
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        stepBy(step);
        break;
      case 'ArrowDown':
        event.preventDefault();
        stepBy(-step);
        break;
      case 'PageUp':
        event.preventDefault();
        stepBy(step * 10);
        break;
      case 'PageDown':
        event.preventDefault();
        stepBy(-step * 10);
        break;
      case 'Home':
        if (min !== undefined) {
          event.preventDefault();
          setDraft(null);
          commit(min);
        }
        break;
      case 'End':
        if (max !== undefined) {
          event.preventDefault();
          setDraft(null);
          commit(max);
        }
        break;
    }
  };

  const atMin = current !== null && min !== undefined && current <= min;
  const atMax = current !== null && max !== undefined && current >= max;

  return (
    <div className={classes}>
      {has(label) && (
        <label htmlFor={fieldId} className="rgu-number-input__label">
          {label}
        </label>
      )}
      <div className="rgu-number-input__box">
        <input
          {...rest}
          id={fieldId}
          className="rgu-number-input__field"
          type="text"
          role="spinbutton"
          inputMode="decimal"
          autoComplete="off"
          disabled={disabled}
          readOnly={readOnly}
          value={draft ?? (current === null ? '' : String(current))}
          aria-valuenow={current ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-invalid={hasError ? true : rest['aria-invalid']}
          aria-describedby={describedBy}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={(event) => {
            onBlur?.(event);
            setDraft(null);
          }}
        />
        <button
          type="button"
          className="rgu-number-input__button"
          aria-label="減らす"
          tabIndex={-1}
          disabled={!editable || atMin}
          onClick={() => stepBy(-step)}
        >
          <Icon name="minus" />
        </button>
        <button
          type="button"
          className="rgu-number-input__button"
          aria-label="増やす"
          tabIndex={-1}
          disabled={!editable || atMax}
          onClick={() => stepBy(step)}
        >
          <Icon name="plus" />
        </button>
      </div>
      {hasError && (
        <p id={errorId} className="rgu-number-input__error">
          {error}
        </p>
      )}
    </div>
  );
}
