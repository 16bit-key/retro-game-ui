import { useEffect, useId, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import { Button } from './Button';

export type ConfirmEditProps = {
  /** Committed value. The consumer owns the value. */
  value: string;
  /** Called with the new value when committed. */
  onConfirm: (value: string) => void;
  /** Called when cancelled. */
  onCancel?: () => void;
  /** Name of the input (aria-label). */
  label: string;
  /** Content of the display side (before editing). value if omitted. */
  children?: ReactNode;
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLSpanElement>, 'onChange' | 'children'>;

/**
 * Small popup that edits a cell value in place and lets you choose commit (Enter / OK) or cancel (Esc / Cancel). Can be placed in a DataTable cell or on its own.
 * It closes only on OK, Esc, or Cancel. Clicking outside or losing focus does not close it and onCancel is not called (by design, so the input being edited is not lost by accident).
 */
export function ConfirmEdit({
  value,
  onConfirm,
  onCancel,
  label,
  children,
  disabled = false,
  className,
  ...rest
}: ConfirmEditProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const popId = useId();
  const classes = ['rgu-confirm-edit', className].filter(Boolean).join(' ');

  useEffect(() => {
    if (editing) inputRef.current?.focus();
    else if (restoreFocus.current) {
      restoreFocus.current = false;
      triggerRef.current?.focus();
    }
  }, [editing]);

  const open = () => {
    if (disabled) return;
    setDraft(value);
    setEditing(true);
  };
  const close = () => {
    restoreFocus.current = true;
    setEditing(false);
  };
  const confirm = () => {
    onConfirm(draft);
    close();
  };
  const cancel = () => {
    onCancel?.();
    close();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      cancel();
    } else if (event.key === 'Enter' && event.target === inputRef.current) {
      event.preventDefault();
      confirm();
    }
  };

  return (
    <span {...rest} className={classes}>
      <button
        ref={triggerRef}
        type="button"
        className="rgu-confirm-edit__trigger"
        aria-haspopup="dialog"
        aria-expanded={editing}
        aria-controls={editing ? popId : undefined}
        disabled={disabled}
        onClick={open}
      >
        {children ?? value}
      </button>
      {editing && (
        <div id={popId} role="dialog" aria-label={label} className="rgu-confirm-edit__pop" onKeyDown={handleKeyDown}>
          <input
            ref={inputRef}
            className="rgu-confirm-edit__field"
            aria-label={label}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <Button type="button" onClick={confirm}>
            決定
          </Button>
          <Button type="button" onClick={cancel}>
            やめる
          </Button>
        </div>
      )}
    </span>
  );
}
