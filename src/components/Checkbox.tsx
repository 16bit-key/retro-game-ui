import { useEffect, useRef } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';

export type CheckboxProps = {
  label?: ReactNode;
  /** When true, represents the indeterminate (partially selected) state. Independent of the checked state; it looks like an intermediate symbol. */
  indeterminate?: boolean;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** Checkbox with a label. className goes on the outer label. Controlled / uncontrolled follows the input's native checked / defaultChecked. */
export function Checkbox({ label, indeterminate = false, className, ...rest }: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const classes = ['rgu-checkbox', className].filter(Boolean).join(' ');
  return (
    <label className={classes}>
      <input {...rest} ref={ref} type="checkbox" className="rgu-checkbox__box" />
      {has(label) && <span className="rgu-checkbox__label">{label}</span>}
    </label>
  );
}
