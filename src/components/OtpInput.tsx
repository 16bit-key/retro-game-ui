import { useRef, useState } from 'react';
import type { ClipboardEvent, ChangeEvent, HTMLAttributes, KeyboardEvent } from 'react';

export type OtpInputProps = {
  /** Number of digits (default 6). */
  length?: number;
  /** When set, controlled mode (the entered string). */
  value?: string;
  /** Initial value in uncontrolled mode. */
  defaultValue?: string;
  /** Called with the entered string every time the content changes. */
  onValueChange?: (value: string) => void;
  /** Called when all digits are filled. */
  onComplete?: (value: string) => void;
  /** If true (default), accepts digits only. If false, any character. */
  numeric?: boolean;
  disabled?: boolean;
  /** Accessible name of each digit's input field (the digit number is added automatically). */
  cellLabel?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>;

/** A code input laid out one character per cell. Typing advances to the next digit, pasting fills all at once, and Backspace goes back to the previous digit. */
export function OtpInput({
  length = 6,
  value,
  defaultValue = '',
  onValueChange,
  onComplete,
  numeric = true,
  disabled = false,
  cellLabel = '桁',
  className,
  ...rest
}: OtpInputProps) {
  const [inner, setInner] = useState(defaultValue);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const classes = ['rgu-otp', className].filter(Boolean).join(' ');
  const sanitize = (text: string) => (numeric ? text.replace(/\D/g, '') : text.replace(/\s/g, ''));
  const current = sanitize(value !== undefined ? value : inner).slice(0, length);

  const commit = (next: string) => {
    if (next === current) return;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
    if (next.length === length) onComplete?.(next);
  };

  const focusCell = (index: number) => {
    const target = Math.max(0, Math.min(length - 1, index));
    const el = refs.current[target];
    el?.focus();
    el?.select();
  };

  // Write chars starting from the digit at index (any overflow continues into the following digits).
  const write = (index: number, chars: string) => {
    const at = Math.min(index, current.length);
    commit((current.slice(0, at) + chars + current.slice(at + chars.length)).slice(0, length));
    focusCell(at + chars.length);
  };

  const handleChange = (index: number) => (event: ChangeEvent<HTMLInputElement>) => {
    const chars = sanitize(event.target.value);
    if (chars === '') return;
    // Typing into a digit that already has a character makes 2 characters, so use only the input excluding the original character
    const old = current[index];
    const typed = old !== undefined && chars.length > 1 ? chars.replace(old, '') || chars : chars;
    write(index, typed.slice(0, length - index));
  };

  const handleKeyDown = (index: number) => (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'Backspace':
        event.preventDefault();
        if (index < current.length) {
          commit(current.slice(0, index) + current.slice(index + 1));
          focusCell(index);
        } else if (index > 0) {
          commit(current.slice(0, index - 1) + current.slice(index));
          focusCell(index - 1);
        }
        break;
      case 'Delete':
        event.preventDefault();
        if (index < current.length) commit(current.slice(0, index) + current.slice(index + 1));
        break;
      case 'ArrowLeft':
        event.preventDefault();
        focusCell(index - 1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        focusCell(index + 1);
        break;
    }
  };

  const handlePaste = (index: number) => (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const chars = sanitize(event.clipboardData.getData('text'));
    if (chars === '') return;
    write(index, chars.slice(0, length - Math.min(index, current.length)));
  };

  return (
    <div {...rest} role="group" className={classes} data-disabled={disabled ? 'true' : undefined}>
      {Array.from({ length }, (_, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          className="rgu-otp__cell"
          type="text"
          inputMode={numeric ? 'numeric' : 'text'}
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`${cellLabel} ${index + 1}`}
          value={current[index] ?? ''}
          disabled={disabled}
          onChange={handleChange(index)}
          onKeyDown={handleKeyDown(index)}
          onPaste={handlePaste(index)}
          onFocus={(event) => event.currentTarget.select()}
        />
      ))}
    </div>
  );
}
