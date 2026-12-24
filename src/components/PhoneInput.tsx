import { useId, useState } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';

export type PhoneCountry = {
  /** Identifier of the country / region (e.g. 'jp'). */
  value: string;
  /** Display name. */
  label: string;
  /** Number prefix (e.g. '+81'). */
  prefix: string;
};

export type PhoneInputValue = { country: string; number: string };

export type PhoneInputProps = {
  label?: ReactNode;
  /** When set, shows the error state and links the message to the input field. */
  error?: ReactNode;
  /** List of selectable countries / regions and prefixes (passed by the consumer). */
  countries: PhoneCountry[];
  /** When set, controlled mode (the consumer owns it). */
  value?: PhoneInputValue;
  /** Initial value in uncontrolled mode. If country is unspecified, the first country / region. */
  defaultValue?: Partial<PhoneInputValue>;
  /** Called with the next value when the country / region or the number changes. */
  onValueChange?: (value: PhoneInputValue) => void;
  /** Name of the country / region select (accessible name). */
  countryLabel?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue' | 'onChange'>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** A phone-number input that pairs the Select and Input styles (country / region select + number input). className is applied to the outer div. */
export function PhoneInput({
  label,
  error,
  id,
  className,
  countries,
  value,
  defaultValue,
  onValueChange,
  countryLabel = '国・地域',
  disabled,
  ...rest
}: PhoneInputProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const errorId = `${fieldId}-error`;
  const [inner, setInner] = useState<PhoneInputValue>({
    country: defaultValue?.country ?? countries[0]?.value ?? '',
    number: defaultValue?.number ?? '',
  });
  const current = value ?? inner;
  const hasError = has(error);
  const describedBy = [rest['aria-describedby'], hasError ? errorId : undefined].filter(Boolean).join(' ') || undefined;
  const classes = ['rgu-input', 'rgu-phone-input', className].filter(Boolean).join(' ');
  const prefix = countries.find((c) => c.value === current.country)?.prefix;

  const update = (patch: Partial<PhoneInputValue>) => {
    const next = { ...current, ...patch };
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  return (
    <div className={classes}>
      {has(label) && (
        <label htmlFor={fieldId} className="rgu-input__label">
          {label}
        </label>
      )}
      <div className="rgu-phone-input__row">
        <select
          className="rgu-select__field rgu-phone-input__country"
          aria-label={countryLabel}
          value={current.country}
          disabled={disabled}
          onChange={(e) => update({ country: e.target.value })}
        >
          {countries.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label + ' (' + c.prefix + ')'}
            </option>
          ))}
        </select>
        {prefix !== undefined && (
          <span className="rgu-phone-input__prefix" aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          {...rest}
          id={fieldId}
          type="tel"
          autoComplete={rest.autoComplete ?? 'tel-national'}
          className="rgu-input__field rgu-phone-input__number"
          value={current.number}
          disabled={disabled}
          aria-invalid={hasError ? true : rest['aria-invalid']}
          aria-describedby={describedBy}
          onChange={(e) => update({ number: e.target.value })}
        />
      </div>
      {hasError && (
        <p id={errorId} className="rgu-input__error">
          {error}
        </p>
      )}
    </div>
  );
}
