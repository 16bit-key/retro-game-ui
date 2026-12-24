import type { HTMLAttributes } from 'react';

export type CodeProps = {
  /** When true, shows as a block (code inside pre). Inline by default. */
  block?: boolean;
} & HTMLAttributes<HTMLElement>;

/** Code display. Shown with a monospace font and a background color, with no syntax highlighting. */
export function Code({ block = false, className, children, ...rest }: CodeProps) {
  if (block) {
    const classes = ['rgu-code', 'rgu-code--block', className].filter(Boolean).join(' ');
    return (
      <pre {...rest} className={classes}>
        <code>{children}</code>
      </pre>
    );
  }
  const classes = ['rgu-code', 'rgu-code--inline', className].filter(Boolean).join(' ');
  return (
    <code {...rest} className={classes}>
      {children}
    </code>
  );
}
