import { useEffect, useRef, useState } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type CopyButtonProps = {
  /** The string to copy. */
  value: string;
  /** Display in the normal state. */
  label?: ReactNode;
  /** Display after a successful copy. */
  copiedLabel?: ReactNode;
  /** Display on copy failure (e.g. environments where the clipboard is unavailable). */
  failedLabel?: ReactNode;
  /** How long to keep the "copied" / "failed" display (milliseconds). */
  resetDelay?: number;
  onCopy?: (result: { value: string; ok: boolean }) => void;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'value'>;

type Phase = 'idle' | 'copied' | 'failed';

/** Button that copies value to the clipboard when pressed and changes its display for a set time. */
export function CopyButton({
  value,
  label = 'コピー',
  copiedLabel = 'コピー済み',
  failedLabel = 'コピーできません',
  resetDelay = 2000,
  onCopy,
  onClick,
  className,
  type = 'button',
  ...rest
}: CopyButtonProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const settle = (next: Phase) => {
    setPhase(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPhase('idle'), resetDelay);
  };

  const handleClick: ButtonHTMLAttributes<HTMLButtonElement>['onClick'] = async (e) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      ok = false;
    }
    settle(ok ? 'copied' : 'failed');
    onCopy?.({ value, ok });
  };

  const classes = ['rgu-button', 'rgu-copy-button', className].filter(Boolean).join(' ');
  const shown = phase === 'copied' ? copiedLabel : phase === 'failed' ? failedLabel : label;
  return (
    <button {...rest} type={type} className={classes} data-state={phase} onClick={handleClick}>
      <span role="status">{shown}</span>
    </button>
  );
}
