import { useRef, useState } from 'react';
import type { DragEvent, HTMLAttributes, KeyboardEvent, ReactNode } from 'react';

export type DropzoneProps = {
  /** Called with the file list when files are dropped or chosen by click. Processing the contents is up to the consumer. */
  onDrop?: (files: File[]) => void;
  /** Accepted types (same format as the input accept attribute). Used to filter the file chooser dialog. */
  accept?: string;
  /** Accept multiple files. If false, only the first one is passed. */
  multiple?: boolean;
  /** Disable (accepts neither drops nor clicks). */
  disabled?: boolean;
  children?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, 'onDrop' | 'children'>;

/**
 * Drop target for dragging and dropping files (role=button). While dragging, data-dragging is set and the frame style changes.
 * Click, Enter, and Space also open the file chooser.
 */
export function Dropzone({
  onDrop,
  accept,
  multiple = false,
  disabled = false,
  className,
  children = 'ここにファイルをドロップ（クリックで選ぶ）',
  onClick,
  onKeyDown,
  ...rest
}: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const classes = ['rgu-dropzone', className].filter(Boolean).join(' ');

  const deliver = (list: FileList | null | undefined) => {
    const files = Array.from(list ?? []);
    if (files.length === 0) return;
    onDrop?.(multiple ? files : files.slice(0, 1));
  };

  const prevent = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled || event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  return (
    <div
      {...rest}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      data-dragging={dragging ? '' : undefined}
      className={classes}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) inputRef.current?.click();
      }}
      onKeyDown={handleKeyDown}
      onDragEnter={(event) => {
        prevent(event);
        if (!disabled) setDragging(true);
      }}
      onDragOver={(event) => {
        prevent(event);
        if (!disabled) setDragging(true);
      }}
      onDragLeave={(event) => {
        prevent(event);
        // Do not clear on entering or leaving child elements
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(event) => {
        prevent(event);
        setDragging(false);
        if (!disabled) deliver(event.dataTransfer?.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        className="rgu-dropzone__native"
        tabIndex={-1}
        aria-hidden="true"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onClick={(event) => event.stopPropagation()}
        onChange={(event) => {
          deliver(event.target.files);
          event.target.value = '';
        }}
      />
      <span className="rgu-dropzone__content">{children}</span>
    </div>
  );
}
