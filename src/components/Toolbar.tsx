import { useId } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type ToolbarProps = {
  /** Title. Also becomes the name of the toolbar (aria-labelledby). */
  title?: ReactNode;
  /** Right-aligned row of actions. */
  actions?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'>;

/** Heading bar of a content area. Has a title and an action row, and is smaller than AppBar. */
export function Toolbar({ title, actions, className, ...rest }: ToolbarProps) {
  const titleId = useId();
  const hasTitle = title !== undefined && title !== null && title !== false && title !== '';
  const classes = ['rgu-toolbar', className].filter(Boolean).join(' ');
  return (
    <div role="toolbar" aria-labelledby={hasTitle ? titleId : undefined} {...rest} className={classes}>
      {hasTitle && (
        <div id={titleId} className="rgu-toolbar__title">
          {title}
        </div>
      )}
      <div className="rgu-toolbar__actions">{actions}</div>
    </div>
  );
}
