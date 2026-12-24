import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ImgHTMLAttributes, ReactNode } from 'react';

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'children'> {
  /** Alt text (required). Also used as the accessible name in the failure display. */
  alt: string;
  /** Aspect ratio (e.g. 1, '16 / 9'). When given, space is reserved before loading. */
  aspectRatio?: number | string;
  /** How the image is fitted. Default cover. */
  fit?: 'cover' | 'contain' | 'fill';
  /** Text shown on load failure. Default is "画像を読み込めません" ("Cannot load the image"). */
  fallback?: ReactNode;
}

type Status = 'loading' | 'loaded' | 'error';

/** Image display. Shows the background while loading, and on failure shows a fallback of a symbol plus text. */
export function Image({
  alt,
  src,
  aspectRatio,
  fit = 'cover',
  fallback = '画像を読み込めません',
  className,
  style,
  onLoad,
  onError,
  ...rest
}: ImageProps) {
  const [state, setState] = useState<{ src: string | undefined; status: Status }>({ src, status: 'loading' });
  const ref = useRef<HTMLImageElement>(null);

  // When src changes, go back to loading (switch synchronously during render so the stale state is never shown)
  let status = state.status;
  if (state.src !== src) {
    status = 'loading';
    setState({ src, status });
  }

  // Recovery for when the image is already loaded (cache, etc.) and the load event was missed
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setState((s) => (s.status === 'loading' ? { ...s, status: 'loaded' } : s));
    }
  }, [src]);

  const classes = ['rgu-image', className].filter(Boolean).join(' ');
  const rootStyle = {
    ...style,
    ...(aspectRatio !== undefined ? { aspectRatio: String(aspectRatio) } : null),
  } as CSSProperties;
  const failed = status === 'error' || !src;

  return (
    <span className={classes} data-state={failed ? 'error' : status} data-fit={fit} style={rootStyle}>
      {failed ? (
        <span role="img" aria-label={alt} className="rgu-image__fallback">
          <span aria-hidden="true" className="rgu-image__mark" />
          <span className="rgu-image__message">{fallback}</span>
        </span>
      ) : (
        <img
          {...rest}
          ref={ref}
          src={src}
          alt={alt}
          className="rgu-image__img"
          onLoad={(event) => {
            setState({ src, status: 'loaded' });
            onLoad?.(event);
          }}
          onError={(event) => {
            setState({ src, status: 'error' });
            onError?.(event);
          }}
        />
      )}
    </span>
  );
}
