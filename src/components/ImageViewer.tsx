import { useEffect, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, PointerEvent } from 'react';

export type ImageViewerPosition = { x: number; y: number };

export type ImageViewerProps = {
  /** URL of the image to display. */
  src: string;
  /** Alt text for the image (also used as the name of the interaction surface). */
  alt: string;
  /** When set, the zoom scale becomes controlled. */
  scale?: number;
  /** Initial scale in uncontrolled mode (default 1). */
  defaultScale?: number;
  /** Called when the scale changes (buttons, wheel, or keys). */
  onScaleChange?: (scale: number) => void;
  /** When set, the position (pan offset in px) becomes controlled. */
  position?: ImageViewerPosition;
  /** Initial position in uncontrolled mode (default is the origin). */
  defaultPosition?: ImageViewerPosition;
  /** Called when the position changes (drag or arrow keys). */
  onPositionChange?: (position: ImageViewerPosition) => void;
  /** Minimum scale (default 1). */
  minScale?: number;
  /** Maximum scale (default 8). */
  maxScale?: number;
  /** Scale step (per button press, wheel tick, or key press; default 0.5). */
  step?: number;
  /** Movement per arrow-key press (px, default 32). */
  panStep?: number;
  /** Disables interaction (only the display remains). */
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

const ORIGIN: ImageViewerPosition = { x: 0, y: 0 };

/**
 * Image zoom/pan viewer. Change the scale with the buttons, the wheel, or keys (+ / - / 0);
 * while zoomed in, move the image by dragging or with the arrow keys (up to where the image still covers the surface). When the scale returns to the minimum, the position returns to the origin too.
 */
export function ImageViewer({
  src,
  alt,
  scale,
  defaultScale = 1,
  onScaleChange,
  position,
  defaultPosition = ORIGIN,
  onPositionChange,
  minScale = 1,
  maxScale = 8,
  step = 0.5,
  panStep = 32,
  disabled = false,
  className,
  ...rest
}: ImageViewerProps) {
  const clampScale = (n: number) => Math.min(maxScale, Math.max(minScale, n));
  const [innerScale, setInnerScale] = useState(() => clampScale(defaultScale));
  const [innerPos, setInnerPos] = useState(defaultPosition);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number; origin: ImageViewerPosition } | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const current = clampScale(scale !== undefined ? scale : innerScale);
  const pos = position !== undefined ? position : innerPos;
  const zoomed = current > minScale;
  const classes = ['rgu-image-viewer', className].filter(Boolean).join(' ');

  // Range in which the zoomed image keeps covering the surface (maximum offset per side). The image scales around its center,
  // and translate works in the pre-zoom coordinate system, so the limit is (image width × scale − surface width) / 2.
  // On an axis where the image is smaller than the surface, it is 0. No clamping while the dimensions are unmeasured (0).
  const limitFor = (s: number): ImageViewerPosition => {
    const view = viewportRef.current;
    const image = imageRef.current;
    if (!view || !image) return { x: Infinity, y: Infinity };
    const axis = (box: number, content: number) =>
      box > 0 && content > 0 ? Math.max(0, (content * s - box) / 2) : Infinity;
    return {
      x: axis(view.clientWidth, image.offsetWidth),
      y: axis(view.clientHeight, image.offsetHeight),
    };
  };
  const clampPos = (p: ImageViewerPosition, s: number): ImageViewerPosition => {
    const lim = limitFor(s);
    // + 0 normalizes -0 to 0 (avoids translate(-0px)).
    return {
      x: Math.min(lim.x, Math.max(-lim.x, p.x)) + 0,
      y: Math.min(lim.y, Math.max(-lim.y, p.y)) + 0,
    };
  };

  const moveTo = (raw: ImageViewerPosition, s: number = current) => {
    const next = clampPos(raw, s);
    if (next.x === pos.x && next.y === pos.y) return;
    if (position === undefined) setInnerPos(next);
    onPositionChange?.(next);
  };

  const zoomTo = (raw: number) => {
    const n = clampScale(raw);
    if (n === current) return;
    if (scale === undefined) setInnerScale(n);
    onScaleChange?.(n);
    // Even if zooming out narrows the range, pull the position back into the new scale's range so the image never leaves the surface.
    moveTo(n <= minScale ? ORIGIN : pos, n);
  };

  const reset = () => {
    // If the scale changes, zoomTo resets the position too. Reset it ourselves only when it does not (prevents a double notification).
    if (current !== minScale) zoomTo(minScale);
    else moveTo(ORIGIN);
  };

  // The wheel must stop the default scroll, so it is received by a plain listener with passive: false.
  const wheelRef = useRef<(event: WheelEvent) => void>(() => undefined);
  wheelRef.current = (event) => {
    if (disabled) return;
    event.preventDefault();
    zoomTo(current + (event.deltaY < 0 ? step : -step));
  };
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const handler = (event: WheelEvent) => wheelRef.current(event);
    el.addEventListener('wheel', handler, { passive: false });
    return () => el.removeEventListener('wheel', handler);
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    switch (event.key) {
      case '+':
      case '=':
        event.preventDefault();
        zoomTo(current + step);
        break;
      case '-':
        event.preventDefault();
        zoomTo(current - step);
        break;
      case '0':
        event.preventDefault();
        reset();
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
      case 'ArrowUp':
      case 'ArrowDown':
        if (!zoomed) return;
        event.preventDefault();
        moveTo({
          x: pos.x + (event.key === 'ArrowLeft' ? panStep : event.key === 'ArrowRight' ? -panStep : 0),
          y: pos.y + (event.key === 'ArrowUp' ? panStep : event.key === 'ArrowDown' ? -panStep : 0),
        });
        break;
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || !zoomed) return;
    drag.current = { x: event.clientX, y: event.clientY, origin: pos };
    setDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    moveTo({ x: d.origin.x + event.clientX - d.x, y: d.origin.y + event.clientY - d.y });
  };

  const endDrag = () => {
    drag.current = null;
    setDragging(false);
  };

  return (
    <div
      {...rest}
      role="group"
      className={classes}
      data-zoomed={zoomed ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
    >
      <div
        ref={viewportRef}
        className="rgu-image-viewer__viewport"
        role="img"
        aria-label={alt}
        aria-roledescription="画像ビューア"
        aria-disabled={disabled ? true : undefined}
        tabIndex={disabled ? -1 : 0}
        data-dragging={dragging ? 'true' : undefined}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <img
          ref={imageRef}
          className="rgu-image-viewer__image"
          src={src}
          alt=""
          draggable={false}
          style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${current})` }}
        />
      </div>
      <div className="rgu-image-viewer__toolbar">
        <button
          type="button"
          className="rgu-image-viewer__button"
          aria-label="縮小"
          disabled={disabled || current <= minScale}
          onClick={() => zoomTo(current - step)}
        >
          －
        </button>
        <span className="rgu-image-viewer__scale" aria-live="polite">
          {Math.round(current * 100)}%
        </span>
        <button
          type="button"
          className="rgu-image-viewer__button"
          aria-label="拡大"
          disabled={disabled || current >= maxScale}
          onClick={() => zoomTo(current + step)}
        >
          ＋
        </button>
        <button
          type="button"
          className="rgu-image-viewer__button"
          aria-label="元に戻す"
          disabled={disabled || (!zoomed && pos.x === 0 && pos.y === 0)}
          onClick={reset}
        >
          もどす
        </button>
      </div>
    </div>
  );
}
