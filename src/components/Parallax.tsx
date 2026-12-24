import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, HTMLAttributes } from 'react';

export type ParallaxProps = {
  /** URL of the background image. */
  src: string;
  /** Ratio at which the background moves. 0 is fixed, 1 moves the same as scrolling (default 0.5 = moves at half speed, lagging behind). */
  speed?: number;
} & HTMLAttributes<HTMLDivElement>;

const getReduceQuery = (): MediaQueryList | null =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

/** Extra amount of background layer taken above and below, and the upper limit of the background offset (px). Within this range, no band without background appears at the edges. Passed to CSS as --rgu-parallax-reach. */
const PARALLAX_REACH = 200;

const clamp = (v: number) => Math.max(-PARALLAX_REACH, Math.min(PARALLAX_REACH, v));

/** Band in which the background image moves slower than scrolling. With reduced-motion settings, the background is fixed. The content overlaps in front. */
export function Parallax({ src, speed = 0.5, className, style, children, ...rest }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const classes = ['rgu-parallax', className].filter(Boolean).join(' ');

  useEffect(() => {
    const mq = getReduceQuery();
    let detach: (() => void) | null = null;

    const stop = () => {
      detach?.();
      detach = null;
    };
    const start = () => {
      const update = () => {
        const rect = ref.current?.getBoundingClientRect();
        if (rect) setOffset(clamp(-rect.top * speed));
      };
      update();
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      detach = () => {
        window.removeEventListener('scroll', update);
        window.removeEventListener('resize', update);
      };
    };
    // Follow mid-session changes to the reduced-motion setting (re-subscribe to scroll each time it changes).
    const apply = () => {
      stop();
      if (mq?.matches) {
        setOffset(0);
      } else {
        start();
      }
    };

    apply();
    mq?.addEventListener('change', apply);
    return () => {
      mq?.removeEventListener('change', apply);
      stop();
    };
  }, [speed]);

  const layer = {
    '--rgu-parallax-reach': `${PARALLAX_REACH}px`,
    backgroundImage: `url("${src}")`,
    transform: `translateY(${offset}px)`,
  } as CSSProperties;
  return (
    <div {...rest} ref={ref} className={classes} style={style}>
      <div className="rgu-parallax__bg" aria-hidden="true" style={layer} />
      <div className="rgu-parallax__body">{children}</div>
    </div>
  );
}
