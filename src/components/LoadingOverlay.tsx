import type { HTMLAttributes, ReactNode } from 'react';
import { Spinner } from './Spinner';

export type LoadingOverlayProps = {
  /** Show or hide. Default true. When false, nothing is rendered. */
  visible?: boolean;
  /** When true, covers the whole screen (fixed). By default, covers the area of the positioned parent (absolute). */
  fixed?: boolean;
  /** Size of the Spinner. */
  size?: number | string;
  /** Accessible name. */
  label?: string;
  /** Supplementary text shown below the Spinner. */
  children?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/** Semi-transparent veil that covers an area, with a Spinner in the center. Use it with a parent that has position (relative, etc.). */
export function LoadingOverlay({
  visible = true,
  fixed = false,
  size,
  label,
  className,
  children,
  ...rest
}: LoadingOverlayProps) {
  if (!visible) return null;
  const classes = ['rgu-loading-overlay', fixed && 'rgu-loading-overlay--fixed', className]
    .filter(Boolean)
    .join(' ');
  return (
    <div {...rest} aria-busy="true" className={classes}>
      <div className="rgu-loading-overlay__scrim" aria-hidden="true" />
      <div className="rgu-loading-overlay__content">
        <Spinner size={size} label={label} />
        {children !== undefined && children !== null && <div className="rgu-loading-overlay__text">{children}</div>}
      </div>
    </div>
  );
}
