import { cloneElement, useEffect, useId, useRef, useState } from 'react';
import type { FocusEvent, HTMLAttributes, ReactElement, ReactNode } from 'react';

export type TooltipPlacement = 'top' | 'bottom';

export type TooltipProps = {
  content: ReactNode;
  /** Milliseconds from hover/focus until it appears. Default 300. */
  delay?: number;
  placement?: TooltipPlacement;
  /** The (single) element the description is for. aria-describedby is attached. */
  children: ReactElement<{ 'aria-describedby'?: string }>;
} & Omit<HTMLAttributes<HTMLSpanElement>, 'content' | 'children'>;

/** Small description shown on hover and focus. Closes with Esc. */
export function Tooltip({
  content,
  delay = 300,
  placement = 'top',
  children,
  className,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onKeyDown,
  ...rest
}: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const clear = () => {
    if (timer.current !== undefined) clearTimeout(timer.current);
    timer.current = undefined;
  };
  useEffect(() => clear, []);

  const show = () => {
    clear();
    if (delay <= 0) setOpen(true);
    else timer.current = setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    clear();
    setOpen(false);
  };

  const describedBy = [children.props['aria-describedby'], id].filter(Boolean).join(' ');
  const classes = ['rgu-tooltip-wrap', className].filter(Boolean).join(' ');
  return (
    <span
      {...rest}
      className={classes}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        show();
      }}
      onMouseLeave={(e) => {
        onMouseLeave?.(e);
        hide();
      }}
      onFocus={(e: FocusEvent<HTMLSpanElement>) => {
        onFocus?.(e);
        show();
      }}
      onBlur={(e: FocusEvent<HTMLSpanElement>) => {
        onBlur?.(e);
        hide();
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.key === 'Escape') hide();
      }}
    >
      {cloneElement(children, { 'aria-describedby': describedBy })}
      <span id={id} role="tooltip" hidden={!open} data-placement={placement} className="rgu-tooltip">
        {content}
      </span>
    </span>
  );
}
