import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { useEscape, useRestoreFocus } from './overlay';

export type TourStep = {
  /** Id of the target element the bubble points to (the DOM id attribute). If not found, shown at the center of the screen. */
  target: string;
  title?: ReactNode;
  content: ReactNode;
  /** Side of the target on which to show the bubble. Default is below. */
  placement?: 'bottom' | 'top';
};

export type TourProps = {
  steps: TourStep[];
  /** Whether it is shown (the consumer owns it). */
  open: boolean;
  /** Called by a close action (close button, Esc, finishing the last step). */
  onClose?: () => void;
  /** When set, the step is controlled (0-based). */
  step?: number;
  /** Initial step in uncontrolled mode. */
  defaultStep?: number;
  /** Called when moving between steps. */
  onStepChange?: (step: number) => void;
  /** Called when "Finish" is pressed on the last step (onClose is called right after). */
  onFinish?: () => void;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

type Box = { top: number; left: number; width: number; height: number };

const measure = (id: string): Box | null => {
  const el = document.getElementById(id);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { top: r.top, left: r.left, width: r.width, height: r.height };
};

/** Step-by-step guide. Shows a bubble at the position of the target element (specified by id), with previous/next navigation and an exit. */
export function Tour({
  steps,
  open,
  onClose,
  step,
  defaultStep = 0,
  onStepChange,
  onFinish,
  className,
  ...rest
}: TourProps) {
  const titleId = useId();
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [inner, setInner] = useState(defaultStep);
  const raw = step !== undefined ? step : inner;
  const index = Math.min(Math.max(raw, 0), Math.max(steps.length - 1, 0));
  const current = steps[index];
  const [box, setBox] = useState<Box | null>(null);

  // Measure the target's position. Re-measure when the step or visibility switches, on resize, and on scroll.
  const targetId = current?.target;
  useLayoutEffect(() => {
    if (!open || !targetId) return;
    const update = () => setBox(measure(targetId));
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open, targetId]);

  // Record the pre-open focus position before the code that moves focus (effects run in declaration order)
  useRestoreFocus(open);

  // Move focus to the bubble every time the step changes (the starting point for screen readers)
  useEffect(() => {
    if (open) bubbleRef.current?.focus();
  }, [open, index]);

  useEscape(open, () => onClose?.());

  if (!open || !current) return null;

  const go = (next: number) => {
    if (step === undefined) setInner(next);
    onStepChange?.(next);
  };
  const last = index === steps.length - 1;

  const placement = current.placement ?? 'bottom';
  const style = box
    ? {
        left: box.left,
        top: placement === 'bottom' ? box.top + box.height : box.top,
      }
    : undefined;

  const classes = ['rgu-tour', className].filter(Boolean).join(' ');
  return (
    <div {...rest} className={classes} data-targeted={box ? '' : undefined}>
      {box && (
        <div
          className="rgu-tour__mark"
          aria-hidden="true"
          style={{ top: box.top, left: box.left, width: box.width, height: box.height }}
        />
      )}
      <div
        ref={bubbleRef}
        role="dialog"
        aria-labelledby={current.title ? titleId : undefined}
        aria-label={current.title ? undefined : `ガイド ${index + 1} / ${steps.length}`}
        tabIndex={-1}
        data-placement={placement}
        className="rgu-tour__bubble"
        style={style}
      >
        {current.title && (
          <div id={titleId} className="rgu-tour__title">
            {current.title}
          </div>
        )}
        <div className="rgu-tour__content">{current.content}</div>
        <div className="rgu-tour__footer">
          <span className="rgu-tour__count" aria-live="polite">
            {index + 1} / {steps.length}
          </span>
          <button type="button" className="rgu-tour__button" onClick={() => onClose?.()}>
            閉じる
          </button>
          <button type="button" className="rgu-tour__button" disabled={index === 0} onClick={() => go(index - 1)}>
            前へ
          </button>
          {last ? (
            <button
              type="button"
              className="rgu-tour__button"
              onClick={() => {
                onFinish?.();
                onClose?.();
              }}
            >
              完了
            </button>
          ) : (
            <button type="button" className="rgu-tour__button" onClick={() => go(index + 1)}>
              次へ
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
