import { useEffect, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import { useEscape, useFocusTrap, useRestoreFocus } from './overlay';

export type LightboxItem = { src: string; alt?: string; caption?: ReactNode };

export type LightboxProps = {
  items: LightboxItem[];
  /** Whether it is shown (the consumer owns this). */
  open: boolean;
  /** Called on a close action (close button, Esc, backdrop click). */
  onClose?: () => void;
  /** When given, controlled mode for the image being shown (0-based). */
  index?: number;
  /** Initial position in uncontrolled mode. */
  defaultIndex?: number;
  /** Called when moving to the previous/next image. */
  onIndexChange?: (index: number) => void;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/** Full-screen image display. Has previous/next navigation (buttons, left/right keys) and a close action. Has a backdrop. */
export function Lightbox({
  items,
  open,
  onClose,
  index,
  defaultIndex = 0,
  onIndexChange,
  className,
  'aria-label': ariaLabel = '画像表示',
  onKeyDown,
  ...rest
}: LightboxProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [inner, setInner] = useState(defaultIndex);
  const raw = index !== undefined ? index : inner;
  const current = Math.min(Math.max(raw, 0), Math.max(items.length - 1, 0));

  const trapTab = useFocusTrap(rootRef);

  // Record the focus position from before opening, ahead of the focus-moving logic (effects run in declaration order)
  useRestoreFocus(open);
  useEffect(() => {
    if (open) rootRef.current?.focus();
  }, [open]);

  useEscape(open, () => onClose?.());

  const item = items[current];
  if (!open || !item) return null;

  const go = (next: number) => {
    if (next < 0 || next >= items.length || next === current) return;
    if (index === undefined) setInner(next);
    onIndexChange?.(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    trapTab(event);
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(current - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(current + 1);
    }
  };

  const classes = ['rgu-lightbox', className].filter(Boolean).join(' ');
  return (
    <div
      {...rest}
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      tabIndex={-1}
      className={classes}
      onKeyDown={handleKeyDown}
      onClick={(event) => {
        rest.onClick?.(event);
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <button type="button" aria-label="閉じる" className="rgu-lightbox__close" onClick={() => onClose?.()} />
      <button
        type="button"
        aria-label="前へ"
        className="rgu-lightbox__nav rgu-lightbox__nav--prev"
        disabled={current === 0}
        onClick={() => go(current - 1)}
      />
      <figure className="rgu-lightbox__figure">
        <img src={item.src} alt={item.alt ?? ''} className="rgu-lightbox__image" />
        <figcaption className="rgu-lightbox__caption">
          {item.caption}
          <span className="rgu-lightbox__count" aria-live="polite">
            {current + 1} / {items.length}
          </span>
        </figcaption>
      </figure>
      <button
        type="button"
        aria-label="次へ"
        className="rgu-lightbox__nav rgu-lightbox__nav--next"
        disabled={current === items.length - 1}
        onClick={() => go(current + 1)}
      />
    </div>
  );
}
