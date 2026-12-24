import { useEffect, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, MouseEvent } from 'react';

export type DialogProps = {
  text: string;
  /** Milliseconds per character. Default 30. */
  speed?: number;
  /** Called once when the full text has been shown. */
  onComplete?: () => void;
} & HTMLAttributes<HTMLDivElement>;

/** Text advance that shows one character at a time. Clicking / Enter / Space while it is showing reveals the whole text at once. */
export function Dialog({
  text,
  speed = 30,
  onComplete,
  className,
  onClick,
  onKeyDown,
  tabIndex = 0,
  ...rest
}: DialogProps) {
  // Keep which text the displayed character count belongs to, so a stale value is not used right after text changes
  const [progress, setProgress] = useState({ text, count: 0 });
  const count = progress.text === text ? progress.count : 0;
  const done = count >= text.length;

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  useEffect(() => {
    if (done) return;
    const id = setInterval(() => {
      setProgress((prev) => ({
        text,
        count: Math.min((prev.text === text ? prev.count : 0) + 1, text.length),
      }));
    }, speed);
    return () => clearInterval(id);
  }, [text, speed, done]);

  useEffect(() => {
    if (done) onCompleteRef.current?.();
  }, [done, text]);

  const skip = () => {
    if (!done) setProgress({ text, count: text.length });
  };

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    onClick?.(event);
    skip();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'Enter' || event.key === ' ') {
      if (!done) event.preventDefault();
      skip();
    }
  };

  const classes = ['rgu-dialog', className].filter(Boolean).join(' ');
  return (
    <div
      {...rest}
      role="group"
      aria-label={text}
      tabIndex={tabIndex}
      className={classes}
      data-complete={done ? 'true' : 'false'}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <span className="rgu-dialog__text" aria-hidden="true">
        {text.slice(0, count)}
      </span>
      {done && <span className="rgu-dialog__next" aria-hidden="true" />}
    </div>
  );
}
