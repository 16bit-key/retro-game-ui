import { useEffect, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type AvatarSize = 'sm' | 'md' | 'lg';
export type AvatarStatus = 'normal' | 'success' | 'warning' | 'danger';

export type AvatarProps = {
  /** Image URL. If loading fails, falls back to the initial. */
  src?: string;
  /** Alt text of the image. Uses name if omitted. */
  alt?: string;
  /** Name. When there is no image, the first character is shown as the initial (also used as the accessible name). */
  name?: string;
  /** Fallback shown when there is neither image nor name (a symbol, etc.). Defaults to "?". */
  fallback?: ReactNode;
  size?: AvatarSize;
  /** When given, overlays a status dot at the bottom right (online, etc.). */
  status?: AvatarStatus;
  /** Accessible name of the status dot (e.g. "Online"). */
  statusLabel?: string;
} & HTMLAttributes<HTMLSpanElement>;

/** Small face representing a user or similar. Falls back in the order image -> initial -> symbol. The shape follows the theme's corner rounding. */
export function Avatar({
  src,
  alt,
  name,
  fallback = '?',
  size = 'md',
  status,
  statusLabel,
  className,
  ...rest
}: AvatarProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const showImage = !!src && !failed;
  const initial = name ? Array.from(name.trim())[0] : undefined;
  const label = alt ?? name;
  const classes = ['rgu-avatar', `rgu-avatar--${size}`, className].filter(Boolean).join(' ');

  return (
    <span {...rest} className={classes}>
      {showImage ? (
        <img className="rgu-avatar__image" src={src} alt={label ?? ''} onError={() => setFailed(true)} />
      ) : (
        <span className="rgu-avatar__text" role={label ? 'img' : undefined} aria-label={label || undefined}>
          {initial ?? fallback}
        </span>
      )}
      {status ? (
        <span
          className={`rgu-avatar__status rgu-avatar__status--${status}`}
          role={statusLabel ? 'img' : undefined}
          aria-label={statusLabel}
        />
      ) : null}
    </span>
  );
}
