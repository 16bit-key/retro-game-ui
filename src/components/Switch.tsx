import type { InputHTMLAttributes, ReactNode } from 'react';

export type SwitchProps = {
  label?: ReactNode;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role'>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** On/off toggle (role="switch"). className goes on the outer label. Controlled / uncontrolled follows the input's native checked / defaultChecked. */
export function Switch({ label, className, ...rest }: SwitchProps) {
  const classes = ['rgu-switch', className].filter(Boolean).join(' ');
  return (
    <label className={classes}>
      <input {...rest} type="checkbox" role="switch" className="rgu-switch__input" />
      {has(label) && <span className="rgu-switch__label">{label}</span>}
    </label>
  );
}
