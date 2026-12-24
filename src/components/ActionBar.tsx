import type { HTMLAttributes, ReactNode } from 'react';

export type ActionBarProps = {
  /** Number of selected items. When given, the count is shown on the left. */
  count?: number;
  /** Word placed after the count. */
  countLabel?: ReactNode;
  /** Action row (buttons, etc.). */
  children?: ReactNode;
  /** When true, it is placed in the normal flow instead of being fixed to the bottom of the screen. */
  inline?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/** Bulk-action bar fixed to the bottom of the screen. Holds the selected-item count display and the action row. The count is a live region (aria-live). */
export function ActionBar({
  count,
  countLabel = '件選択中',
  children,
  inline = false,
  className,
  ...rest
}: ActionBarProps) {
  const classes = ['rgu-actionbar', className].filter(Boolean).join(' ');
  return (
    <div role="region" {...rest} className={classes} data-inline={inline ? 'true' : undefined}>
      <div className="rgu-actionbar__count" aria-live="polite">
        {count !== undefined && (
          <>
            <span className="rgu-actionbar__number">{count}</span>
            {countLabel}
          </>
        )}
      </div>
      <div className="rgu-actionbar__actions">{children}</div>
    </div>
  );
}
