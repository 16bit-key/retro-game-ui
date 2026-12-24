import type { HTMLAttributes, ReactNode } from 'react';
import { OverlayCore } from './OverlayCore';

export type ModalProps = {
  /** The consumer owns showing and hiding. */
  open: boolean;
  /** Called on Esc, backdrop click, or the close button. */
  onClose?: () => void;
  title?: ReactNode;
  /** Whether a backdrop click closes it. Default true. */
  closeOnBackdrop?: boolean;
  /** Whether Esc closes it. Default true. */
  closeOnEscape?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'title'>;

/** Modal with a backdrop. While open it keeps focus inside, and on close returns focus to its position before opening. */
export function Modal({ open, onClose, title, closeOnBackdrop, closeOnEscape, children, ...rest }: ModalProps) {
  return (
    <OverlayCore
      {...rest}
      open={open}
      kind="modal"
      placement="center"
      onClose={onClose}
      title={title}
      closeOnBackdrop={closeOnBackdrop}
      closeOnEscape={closeOnEscape}
    >
      {children}
    </OverlayCore>
  );
}
