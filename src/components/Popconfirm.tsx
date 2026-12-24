import { cloneElement, useEffect, useId, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactElement, ReactNode } from 'react';

export type PopconfirmProps = {
  /** Confirmation text. */
  title: ReactNode;
  /** Called only when "OK" (the confirm choice) is chosen. */
  onConfirm?: () => void;
  /** Called when "Cancel" is chosen, or when closed via Esc or an outside click. */
  onCancel?: () => void;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  /** Controlled mode. When given, the consumer owns open/closed. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The element to confirm (one). Clicking it opens the popup. */
  children: ReactElement<{ onClick?: (event: never) => void; 'aria-expanded'?: boolean; 'aria-haspopup'?: 'dialog' }>;
} & Omit<HTMLAttributes<HTMLSpanElement>, 'title' | 'children'>;

/** Small confirmation popup shown near its target. onConfirm is called only on confirm. */
export function Popconfirm({
  title,
  onConfirm,
  onCancel,
  confirmLabel = 'よい',
  cancelLabel = 'やめる',
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
  className,
  onKeyDown,
  ...rest
}: PopconfirmProps) {
  const titleId = useId();
  const [inner, setInner] = useState(defaultOpen);
  const controlled = openProp !== undefined;
  const open = controlled ? openProp : inner;
  const rootRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const setOpen = (next: boolean) => {
    if (!controlled) setInner(next);
    onOpenChange?.(next);
  };
  const cancel = () => {
    setOpen(false);
    onCancel?.();
  };
  const cancelRef = useRef(cancel);
  useEffect(() => {
    cancelRef.current = cancel;
  });

  // When opened, focus the first button inside, and close on outside click
  useEffect(() => {
    if (!open) return;
    popRef.current?.querySelector<HTMLElement>('button')?.focus();
    const onDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) cancelRef.current();
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (open && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      cancel();
      rootRef.current?.querySelector<HTMLElement>('.rgu-popconfirm__target > *')?.focus();
    }
  };

  const classes = ['rgu-popconfirm', className].filter(Boolean).join(' ');
  return (
    <span {...rest} ref={rootRef} className={classes} onKeyDown={handleKeyDown}>
      <span className="rgu-popconfirm__target">
        {cloneElement(children, {
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          onClick: (event: never) => {
            children.props.onClick?.(event);
            setOpen(!open);
          },
        })}
      </span>
      {open && (
        <div ref={popRef} role="dialog" aria-labelledby={titleId} className="rgu-popconfirm__pop">
          <div id={titleId} className="rgu-popconfirm__title">
            {title}
          </div>
          <div className="rgu-popconfirm__actions">
            <button
              type="button"
              className="rgu-popconfirm__confirm"
              onClick={() => {
                setOpen(false);
                onConfirm?.();
              }}
            >
              {confirmLabel}
            </button>
            <button type="button" className="rgu-popconfirm__cancel" onClick={cancel}>
              {cancelLabel}
            </button>
          </div>
        </div>
      )}
    </span>
  );
}
