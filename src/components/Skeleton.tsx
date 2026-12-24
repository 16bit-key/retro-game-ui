import type { CSSProperties, HTMLAttributes } from 'react';

export type SkeletonVariant = 'rect' | 'circle' | 'text';

export type SkeletonProps = {
  /** Shape. rect = rectangle, circle = circle, text = lines (lines of them). Default rect. */
  variant?: SkeletonVariant;
  width?: number | string;
  height?: number | string;
  /** Number of lines when variant="text". Default 1. The last line is shorter. */
  lines?: number;
  /** When false, stops the blinking/pulsing. Default true. */
  animated?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/** Placeholder shown while loading. Decorative, so it is excluded from screen readers (aria-hidden). Convey the waiting state with the parent's aria-busy, etc. */
export function Skeleton({
  variant = 'rect',
  width,
  height,
  lines = 1,
  animated = true,
  className,
  style,
  ...rest
}: SkeletonProps) {
  const classes = [
    'rgu-skeleton',
    `rgu-skeleton--${variant}`,
    animated && 'rgu-skeleton--animated',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (variant === 'text') {
    const count = Math.max(1, Math.floor(Number.isFinite(lines) ? lines : 1));
    const merged: CSSProperties = { ...style, width, height };
    return (
      <div {...rest} aria-hidden="true" className={classes} style={merged}>
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            className={['rgu-skeleton__line', count > 1 && i === count - 1 && 'rgu-skeleton__line--last']
              .filter(Boolean)
              .join(' ')}
          />
        ))}
      </div>
    );
  }
  const merged: CSSProperties = { ...style, width, height };
  return <div {...rest} aria-hidden="true" className={classes} style={merged} />;
}
