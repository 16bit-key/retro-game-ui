import { useId, useRef, useState } from 'react';
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from 'react';

export type FileInputProps = {
  label?: ReactNode;
  /** When given, shows the error state and links the message to the input. */
  error?: ReactNode;
  /** Text shown when nothing is selected. */
  placeholder?: ReactNode;
  /** Called with the currently selected file list on every select / clear (empty array on clear). */
  onFilesChange?: (files: File[]) => void;
  /** Button text. choose is for selecting, clear is for clearing. */
  buttonLabels?: { choose: ReactNode; clear: ReactNode };
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue'>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

const DEFAULT_BUTTON_LABELS = { choose: '選択', clear: 'クリア' };

/**
 * File picker styled like Input. Lists the selected file names, and clearing empties the selection. Supports multiple and accept.
 * Because of browser rules the value cannot be set from outside, so it is uncontrolled only (changes are received via onFilesChange). className is applied to the outer div.
 */
export function FileInput({
  label,
  error,
  id,
  className,
  placeholder = '選ばれていません',
  onFilesChange,
  buttonLabels = DEFAULT_BUTTON_LABELS,
  onChange,
  ...rest
}: FileInputProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const errorId = `${fieldId}-error`;
  const listId = `${fieldId}-files`;
  const labelId = `${fieldId}-label`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const hasError = has(error);
  const describedBy = [rest['aria-describedby'], hasError ? errorId : undefined].filter(Boolean).join(' ') || undefined;
  const classes = ['rgu-input', 'rgu-fileinput', className].filter(Boolean).join(' ');

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = Array.from(event.target.files ?? []);
    setFiles(next);
    onChange?.(event);
    onFilesChange?.(next);
  };

  const clear = () => {
    if (inputRef.current) inputRef.current.value = '';
    setFiles([]);
    onFilesChange?.([]);
  };

  return (
    <div className={classes}>
      {has(label) && (
        <span id={labelId} className="rgu-input__label">
          {label}
        </span>
      )}
      <div className="rgu-fileinput__row">
        <input
          {...rest}
          ref={inputRef}
          id={fieldId}
          type="file"
          className="rgu-fileinput__native"
          tabIndex={-1}
          aria-hidden="true"
          onChange={handleChange}
        />
        <button
          type="button"
          className="rgu-fileinput__button"
          aria-labelledby={has(label) ? `${labelId} ${fieldId}-choose` : undefined}
          aria-describedby={[listId, describedBy].filter(Boolean).join(' ')}
          aria-invalid={hasError ? true : undefined}
          disabled={rest.disabled}
          onClick={() => inputRef.current?.click()}
        >
          <span id={`${fieldId}-choose`}>{buttonLabels.choose}</span>
        </button>
        <ul id={listId} className="rgu-fileinput__files" data-empty={files.length === 0 ? '' : undefined}>
          {files.length === 0 ? (
            <li className="rgu-fileinput__placeholder">{placeholder}</li>
          ) : (
            files.map((file, index) => (
              <li key={`${file.name}-${index}`} className="rgu-fileinput__file">
                {file.name}
              </li>
            ))
          )}
        </ul>
        {files.length > 0 && (
          <button type="button" className="rgu-fileinput__clear" disabled={rest.disabled} onClick={clear}>
            {buttonLabels.clear}
          </button>
        )}
      </div>
      {hasError && (
        <p id={errorId} className="rgu-input__error">
          {error}
        </p>
      )}
    </div>
  );
}
