import type { HTMLAttributes, ReactNode } from 'react';
import { OverlayCore } from './OverlayCore';

export type BottomSheetProps = {
  /** Showing and hiding is up to the consumer. */
  open: boolean;
  /** Called on Esc or a click on the backdrop. */
  onClose?: () => void;
  title?: ReactNode;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'title'>;

/** Sheet with a backdrop that slides up from the bottom of the screen (shares its foundation with Modal). */
export function BottomSheet({
  open,
  onClose,
  title,
  closeOnBackdrop,
  closeOnEscape,
  children,
  ...rest
}: BottomSheetProps) {
  return (
    <OverlayCore
      {...rest}
      open={open}
      kind="sheet"
      placement="bottom"
      onClose={onClose}
      title={title}
      closeOnBackdrop={closeOnBackdrop}
      closeOnEscape={closeOnEscape}
    >
      {children}
    </OverlayCore>
  );
}
