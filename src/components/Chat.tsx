import { useId, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode, TextareaHTMLAttributes } from 'react';

export type ChatMessageFrom = 'self' | 'other' | 'system';

export type ChatProps = HTMLAttributes<HTMLDivElement>;

/** Conversation log that lists messages vertically. With role="log", newly added messages are announced to assistive technology. */
export function Chat({ className, children, ...rest }: ChatProps) {
  const classes = ['rgu-chat', className].filter(Boolean).join(' ');
  return (
    <div aria-live="polite" aria-relevant="additions" {...rest} role="log" className={classes}>
      {children}
    </div>
  );
}

export type ChatMessageProps = {
  /** Role of the speaker. self is right-aligned, other is left-aligned, system is a centered notice. */
  from?: ChatMessageFrom;
  /** Speaker name (not shown for system). */
  author?: ReactNode;
  /** Supplementary text such as a timestamp. */
  time?: ReactNode;
  /** While true, treated as being generated: blinks a cursor at the end and sets aria-busy. */
  streaming?: boolean;
} & HTMLAttributes<HTMLDivElement>;

const has = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** One message (speech bubble) of the conversation log. Can also be used as-is for a read-only conversation display. */
export function ChatMessage({
  from = 'other',
  author,
  time,
  streaming = false,
  className,
  children,
  ...rest
}: ChatMessageProps) {
  const classes = [
    'rgu-chat-message',
    `rgu-chat-message--${from}`,
    streaming ? 'rgu-chat-message--streaming' : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const showMeta = from !== 'system' && (has(author) || has(time));
  return (
    <div {...rest} className={classes} aria-busy={streaming || undefined}>
      {showMeta && (
        <p className="rgu-chat-message__meta">
          {has(author) && <span className="rgu-chat-message__author">{author}</span>}
          {has(time) && <span className="rgu-chat-message__time">{time}</span>}
        </p>
      )}
      <div className="rgu-chat-message__bubble">
        {children}
        {streaming && <span className="rgu-chat-message__caret" aria-hidden="true" />}
      </div>
    </div>
  );
}

export type ChatInputProps = {
  /** When given, controlled mode. */
  value?: string;
  /** Initial value in uncontrolled mode. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called on a send action (Enter or the send button). Not called when the text is only whitespace. In uncontrolled mode the field is cleared after sending. */
  onSend?: (text: string) => void;
  /** Text of the send button. */
  sendLabel?: ReactNode;
  /** Controls placed between the input and the send button (an attach button, etc.). */
  actions?: ReactNode;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'defaultValue' | 'onChange'>;

/** Multi-line input plus a send button. Enter sends and Shift+Enter inserts a newline (Enter while confirming IME composition does not send). */
export function ChatInput({
  value,
  defaultValue = '',
  onValueChange,
  onSend,
  sendLabel = '送信',
  actions,
  disabled,
  className,
  id,
  rows = 2,
  onKeyDown,
  ...rest
}: ChatInputProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const controlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue);
  const text = controlled ? value : inner;
  const canSend = !disabled && text.trim() !== '';

  const change = (next: string) => {
    if (!controlled) setInner(next);
    onValueChange?.(next);
  };

  const send = () => {
    if (!canSend) return;
    onSend?.(text);
    if (!controlled) setInner('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    send();
  };

  const classes = ['rgu-chat-input', className].filter(Boolean).join(' ');
  return (
    <div className={classes}>
      <textarea
        {...rest}
        id={fieldId}
        rows={rows}
        disabled={disabled}
        value={text}
        className="rgu-input__field rgu-chat-input__field"
        onChange={(e) => change(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      {has(actions) && <div className="rgu-chat-input__actions">{actions}</div>}
      <button type="button" className="rgu-button rgu-chat-input__send" disabled={!canSend} onClick={send}>
        {sendLabel}
      </button>
    </div>
  );
}
