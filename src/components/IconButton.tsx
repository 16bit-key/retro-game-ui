import type { ButtonHTMLAttributes } from 'react';

export type IconButtonProps = {
  /** Symbol character used as the content (expected to be a single character). */
  icon: string;
  /** A symbol alone does not convey meaning, so a name for screen readers is required. */
  'aria-label': string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'>;

/** Small button whose content is a single symbol character. Shares the Button style (rgu-button). */
export function IconButton({ icon, className, type = 'button', ...rest }: IconButtonProps) {
  const classes = ['rgu-button', 'rgu-icon-button', className].filter(Boolean).join(' ');
  return (
    <button {...rest} type={type} className={classes}>
      <span aria-hidden="true" className="rgu-icon-button__icon">
        {icon}
      </span>
    </button>
  );
}
