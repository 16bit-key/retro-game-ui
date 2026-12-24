import { useId } from 'react';
import type { ReactNode, SelectHTMLAttributes } from 'react';

export type SelectOption = { value: string; label: string; disabled?: boolean };

export type SelectProps = {
  label?: ReactNode;
  options: SelectOption[];
} & SelectHTMLAttributes<HTMLSelectElement>;

/**
 * Dropdown select for forms (native select).
 * Its purpose differs from Menu, which is an always-visible list. Controlled / uncontrolled is chosen via value / defaultValue.
 */
export function Select({ label, options, id, className, ...rest }: SelectProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const hasLabel = label !== undefined && label !== null && label !== false && label !== '';
  const classes = ['rgu-select', className].filter(Boolean).join(' ');
  return (
    <div className={classes}>
      {hasLabel && (
        <label htmlFor={fieldId} className="rgu-select__label">
          {label}
        </label>
      )}
      <select {...rest} id={fieldId} className="rgu-select__field">
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
