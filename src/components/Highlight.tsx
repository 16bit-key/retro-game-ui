import type { HTMLAttributes } from 'react';

export type HighlightProps = {
  /** Target string. */
  children: string;
  /** Search terms to highlight (multiple allowed). Case-insensitive. Empty strings are ignored. */
  query: string | string[];
} & Omit<HTMLAttributes<HTMLSpanElement>, 'children'>;

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Highlights the parts of a string that match the search terms. */
export function Highlight({ children, query, className, ...rest }: HighlightProps) {
  const words = (Array.isArray(query) ? query : [query]).filter((w) => w !== '');
  const classes = ['rgu-highlight', className].filter(Boolean).join(' ');
  if (words.length === 0) {
    return (
      <span {...rest} className={classes}>
        {children}
      </span>
    );
  }
  // Order longer terms first so the longer one wins where terms overlap.
  const pattern = new RegExp(
    `(${[...words]
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp)
      .join('|')})`,
    'gi',
  );
  // split puts the matched parts of the capture group at odd indexes.
  const parts = children.split(pattern);
  return (
    <span {...rest} className={classes}>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rgu-highlight__mark">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </span>
  );
}
