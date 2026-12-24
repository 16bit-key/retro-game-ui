import { useId } from 'react';
import type { ReactNode, TextareaHTMLAttributes } from 'react';

export type TextareaProps = {
  label?: ReactNode;
  /** When given, shows the error state and ties the message to the input field. */
  error?: ReactNode;
} & TextareaHTMLAttributes<HTMLTextAreaElement>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** Multi-line input field with a label and error. Same style and same aria wiring as Input. className goes on the outer div. */
export function Textarea({ label, error, id, className, ...rest }: TextareaProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const errorId = `${fieldId}-error`;
  const hasError = has(error);
  const describedBy = [rest['aria-describedby'], hasError ? errorId : undefined].filter(Boolean).join(' ') || undefined;
  const classes = ['rgu-input', 'rgu-textarea', className].filter(Boolean).join(' ');
  return (
    <div className={classes}>
      {has(label) && (
        <label htmlFor={fieldId} className="rgu-input__label">
          {label}
        </label>
      )}
      <textarea
        {...rest}
        id={fieldId}
        className="rgu-input__field rgu-textarea__field"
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
