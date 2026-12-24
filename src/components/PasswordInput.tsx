import { useId, useState } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';

export type PasswordInputProps = {
  label?: ReactNode;
  /** When given, shows the error state and links the message to the input. */
  error?: ReactNode;
  /** When given, controls the visibility state (the consumer owns it). */
  visible?: boolean;
  /** Initial visibility state in uncontrolled mode. Default is hidden. */
  defaultVisible?: boolean;
  /** Called with the next visibility state when the toggle button is pressed. */
  onVisibleChange?: (visible: boolean) => void;
  /** Text of the toggle button. show is for when hidden (pressing shows it), hide is for when visible (pressing hides it). */
  toggleLabels?: { show: ReactNode; hide: ReactNode };
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

const DEFAULT_TOGGLE_LABELS = { show: '表示', hide: '非表示' };

/** Password input styled like Input. Has a show / hide toggle button. className is applied to the outer div. */
export function PasswordInput({
  label,
  error,
  id,
  className,
  visible,
  defaultVisible = false,
  onVisibleChange,
  toggleLabels = DEFAULT_TOGGLE_LABELS,
  ...rest
}: PasswordInputProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const errorId = `${fieldId}-error`;
  const [inner, setInner] = useState(defaultVisible);
  const shown = visible !== undefined ? visible : inner;
  const hasError = has(error);
  const describedBy = [rest['aria-describedby'], hasError ? errorId : undefined].filter(Boolean).join(' ') || undefined;
  const classes = ['rgu-input', 'rgu-password-input', className].filter(Boolean).join(' ');

  const toggle = () => {
    const next = !shown;
    if (visible === undefined) setInner(next);
    onVisibleChange?.(next);
  };

  return (
    <div className={classes}>
      {has(label) && (
        <label htmlFor={fieldId} className="rgu-input__label">
          {label}
        </label>
      )}
      <div className="rgu-password-input__row">
        <input
          {...rest}
          id={fieldId}
          type={shown ? 'text' : 'password'}
          className="rgu-input__field rgu-password-input__field"
          aria-invalid={hasError ? true : rest['aria-invalid']}
          aria-describedby={describedBy}
        />
        <button
          type="button"
          className="rgu-password-input__toggle"
          aria-controls={fieldId}
          disabled={rest.disabled}
          onClick={toggle}
        >
          {shown ? toggleLabels.hide : toggleLabels.show}
        </button>
      </div>
      {hasError && (
        <p id={errorId} className="rgu-input__error">
          {error}
        </p>
      )}
    </div>
  );
}
