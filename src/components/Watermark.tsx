import type { CSSProperties, HTMLAttributes } from 'react';

export type WatermarkProps = {
  /** Text to repeat and overlay. */
  text: string;
  /** Tilt angle (degrees). */
  angle?: number;
  /** Spacing between the text items (a CSS length; by default the spacing token). */
  gap?: string;
  /** Number of text items to overlay (enough to fill the area). */
  count?: number;
} & HTMLAttributes<HTMLDivElement>;

/** Repeats faint text over the whole area. Does not block interaction (pointer-events: none). Overlays the content. */
export function Watermark({ text, angle = -20, gap, count = 80, className, style, children, ...rest }: WatermarkProps) {
  const classes = ['rgu-watermark', className].filter(Boolean).join(' ');
  const vars = {
    ...style,
    '--rgu-watermark-angle': `${angle}deg`,
    ...(gap ? { '--rgu-watermark-gap': gap } : {}),
  } as CSSProperties;
  return (
    <div {...rest} className={classes} style={vars}>
      {children}
      <div className="rgu-watermark__layer" aria-hidden="true" data-testid="watermark-layer">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="rgu-watermark__text">
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
