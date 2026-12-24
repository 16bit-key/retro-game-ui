import type { FieldsetHTMLAttributes, ReactNode } from 'react';

export type FieldsetProps = {
  /** Legend. When given, it sits on the top edge of the frame as a legend. */
  legend?: ReactNode;
} & FieldsetHTMLAttributes<HTMLFieldSetElement>;

/** Group frame with a legend (thick-border window style). Adding disabled disables the form components inside it all at once. */
export function Fieldset({ legend, className, children, ...rest }: FieldsetProps) {
  const classes = ['rgu-fieldset', className].filter(Boolean).join(' ');
  return (
    <fieldset {...rest} className={classes}>
      {legend !== undefined && legend !== null && legend !== false && legend !== '' && (
        <legend className="rgu-fieldset__legend">{legend}</legend>
      )}
      {children}
    </fieldset>
  );
}
