import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';

export type InputProps = {
  label?: ReactNode;
  /** When given, shows the error state and ties the message to the input field. */
  error?: ReactNode;
} & InputHTMLAttributes<HTMLInputElement>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** Input field with a label and error. className goes on the outer div. */
export function Input({ label, error, id, className, ...rest }: InputProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const errorId = `${fieldId}-error`;
  const hasError = has(error);
  const describedBy = [rest['aria-describedby'], hasError ? errorId : undefined].filter(Boolean).join(' ') || undefined;
  const classes =['rgu-input', className].filter(Boolean).join(' ');
  return (
    <div className={classes}>
      {has(label) && (
        <label htmlFor={fieldId} className="rgu-input__label">
          {label}
        </label>
      )}
      <input
        {...rest}
        id={fieldId}
        className="rgu-input__field"
        aria-invalid={hasError ? true : rest['aria-invalid']}
        aria-describedby={describedBy}
      />
      {hasError && (
        <p id={errorId} className="rgu-input__error">
          {error}
        </p>
      )}
    </div>
  );
}
