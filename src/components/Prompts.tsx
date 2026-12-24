import { useId, useRef } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';

export type PromptItem = {
  key: string;
  label: ReactNode;
  /** Supplementary text placed under the label. */
  description?: ReactNode;
  disabled?: boolean;
};

export type PromptsProps = {
  items: PromptItem[];
  /** Heading of the suggestion group. If present, it becomes the name of the group. */
  title?: ReactNode;
  /** Called when a suggestion is chosen (click, Enter / Space). */
  onItemClick?: (item: PromptItem) => void;
  /** Lay out vertically. By default they are placed horizontally and wrap. */
  vertical?: boolean;
  /** Disable all suggestions. */
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'title'>;

/**
 * Component that presents a set of suggested questions / instructions. It holds no selection state and only notifies which suggestion was pressed
 * (so there is no controlled / uncontrolled distinction). Suggestions are buttons, and arrow keys move between enabled suggestions (stopping at the ends).
 */
export function Prompts({
  items,
  title,
  onItemClick,
  vertical = false,
  disabled = false,
  className,
  onKeyDown,
  ...rest
}: PromptsProps) {
  const titleId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const classes = ['rgu-prompts', vertical ? 'rgu-prompts--vertical' : '', className].filter(Boolean).join(' ');

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const forward = vertical ? 'ArrowDown' : 'ArrowRight';
    const backward = vertical ? 'ArrowUp' : 'ArrowLeft';
    if (event.key !== forward && event.key !== backward) return;
    const buttons = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []);
    const from = buttons.findIndex((b) => b === document.activeElement);
    if (from === -1) return;
    event.preventDefault();
    buttons[from + (event.key === forward ? 1 : -1)]?.focus();
  };

  return (
    <div
      {...rest}
      role="group"
      aria-labelledby={title ? titleId : undefined}
      className={classes}
      onKeyDown={handleKeyDown}
    >
      {title ? (
        <div id={titleId} className="rgu-prompts__title">
          {title}
        </div>
      ) : null}
      <div ref={listRef} className="rgu-prompts__list">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            className="rgu-prompts__item"
            disabled={disabled || item.disabled}
            onClick={() => onItemClick?.(item)}
          >
            <span className="rgu-prompts__label">{item.label}</span>
            {item.description ? <span className="rgu-prompts__description">{item.description}</span> : null}
          </button>
        ))}
      </div>
    </div>
  );
}
