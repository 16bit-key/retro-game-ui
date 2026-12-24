import { useRef, useState } from 'react';
import type { HTMLAttributes, InputHTMLAttributes, KeyboardEvent, ReactNode } from 'react';

export type RadioProps = {
  label?: ReactNode;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** A single radio button. className is applied to the outer label. Normally used inside RadioGroup. */
export function Radio({ label, className, ...rest }: RadioProps) {
  const classes = ['rgu-radio', className].filter(Boolean).join(' ');
  return (
    <label className={classes}>
      <input {...rest} type="radio" className="rgu-radio__box" />
      {has(label) && <span className="rgu-radio__label">{label}</span>}
    </label>
  );
}

export type RadioOption = { value: string; label: ReactNode; disabled?: boolean };

export type RadioGroupProps = {
  options: RadioOption[];
  /** name shared by all radios. If omitted, no name attribute is added (exclusivity within the group is managed by value). */
  name?: string;
  /** When given, controlled mode (the consumer owns the selection). */
  value?: string;
  /** Initial selection in uncontrolled mode. */
  defaultValue?: string;
  /** Called when the selection changes (click, arrow keys). */
  onValueChange?: (value: string) => void;
  /** Disable the whole group. */
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>;

/** Group of radio buttons. Arrow keys move to and select the next/previous enabled item (wraps around at the ends). */
export function RadioGroup({
  options,
  name,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  className,
  onKeyDown,
  ...rest
}: RadioGroupProps) {
  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const groupRef = useRef<HTMLDivElement>(null);
  const classes = ['rgu-radio-group', className].filter(Boolean).join(' ');

  const enabled = (option: RadioOption | undefined): option is RadioOption =>
    !!option && !option.disabled && !disabled;
  const requested = value !== undefined ? value : inner;
  // When the selection is unset, missing, or disabled, make the first enabled item the Tab entry point (tabIndex 0).
  const checked = options.find((o) => o.value === requested);
  const tabStop = enabled(checked) ? checked : options.find(enabled);

  const change = (next: string) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const select = (index: number) => {
    const option = options[index];
    if (!enabled(option)) return;
    if (option.value !== requested) change(option.value);
    groupRef.current?.querySelectorAll<HTMLInputElement>('input[type="radio"]')[index]?.focus();
  };

  const move = (step: 1 | -1) => {
    const from = options.findIndex((o) => o.value === tabStop?.value);
    if (from === -1) return;
    for (let k = 1; k < options.length; k += 1) {
      const index = (from + step * k + options.length * k) % options.length;
      if (enabled(options[index])) {
        select(index);
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        event.preventDefault();
        move(1);
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        event.preventDefault();
        move(-1);
        break;
    }
  };

  return (
    <div {...rest} ref={groupRef} role="radiogroup" className={classes} onKeyDown={handleKeyDown}>
      {options.map((option, index) => (
        <Radio
          key={option.value}
          name={name}
          value={option.value}
          label={option.label}
          checked={option.value === requested}
          disabled={disabled || option.disabled}
          tabIndex={option === tabStop ? 0 : -1}
          onChange={() => select(index)}
        />
      ))}
    </div>
  );
}
