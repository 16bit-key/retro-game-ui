import { IconButton } from './IconButton';
import type { IconButtonProps } from './IconButton';

export type CloseButtonProps = Omit<IconButtonProps, 'icon' | 'aria-label'> & {
  'aria-label'?: string;
};

/** Close-only button (× symbol). The default name for screen readers is "閉じる" (Close). */
export function CloseButton({ className, 'aria-label': ariaLabel = '閉じる', ...rest }: CloseButtonProps) {
  const classes = ['rgu-close-button', className].filter(Boolean).join(' ');
  return <IconButton {...rest} icon="×" aria-label={ariaLabel} className={classes} />;
}
