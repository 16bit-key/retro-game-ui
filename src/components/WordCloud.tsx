import { useState } from 'react';
import type { HTMLAttributes } from 'react';

export type WordCloudWord = {
  /** The word to show. */
  text: string;
  /** Weight (e.g. occurrence count; larger means displayed larger). */
  weight: number;
  /** Identifier (text if omitted). Must be unique within the list (it is used for selection checks and as the key, so duplicates would make several words selected at once). */
  id?: string;
};

export type WordCloudProps = {
  words: WordCloudWord[];
  /** Number of size levels (default 5, clamped to the range 2-5). */
  levels?: number;
  /** id of the selected word. When given, controlled mode. */
  value?: string | null;
  /** Initial value in uncontrolled mode. */
  defaultValue?: string | null;
  /** Called when a word is chosen (pressing it again gives null to deselect). When given, the words become buttons. */
  onValueChange?: (value: string | null) => void;
  /** Sort by descending weight (default false; if false, the given order is kept). */
  sortByWeight?: boolean;
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLUListElement>, 'defaultValue' | 'onChange' | 'children'>;

/** List that expresses word weight as levels of text size. The level is expressed by data-level (1 is the smallest), and the size and color are decided by the theme CSS. The word id (text if omitted) must be unique within the list. */
export function WordCloud({
  words,
  levels = 5,
  value,
  defaultValue = null,
  onValueChange,
  sortByWeight = false,
  disabled = false,
  className,
  ...rest
}: WordCloudProps) {
  const [inner, setInner] = useState<string | null>(defaultValue);
  const selected = value !== undefined ? value : inner;
  const interactive = onValueChange !== undefined && !disabled;
  const steps = Math.min(5, Math.max(2, Math.floor(levels)));
  const weights = words.map((w) => w.weight);
  const min = Math.min(...weights);
  const max = Math.max(...weights);

  const levelOf = (weight: number) => {
    if (max === min) return Math.ceil(steps / 2);
    return 1 + Math.min(steps - 1, Math.floor(((weight - min) / (max - min)) * steps));
  };

  const shown = sortByWeight ? [...words].sort((a, b) => b.weight - a.weight) : words;

  const toggle = (id: string) => {
    const next = selected === id ? null : id;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const classes = ['rgu-word-cloud', disabled ? 'rgu-word-cloud--disabled' : '', className].filter(Boolean).join(' ');

  return (
    <ul {...rest} className={classes} aria-disabled={disabled || undefined}>
      {shown.map((word) => {
        const id = word.id ?? word.text;
        const isSelected = selected === id;
        const wordClasses = ['rgu-word-cloud__word', isSelected ? 'rgu-word-cloud__word--selected' : ''].filter(Boolean).join(' ');
        return (
          <li key={id} className="rgu-word-cloud__item">
            {interactive ? (
              <button
                type="button"
                className={wordClasses}
                data-level={levelOf(word.weight)}
                aria-pressed={isSelected}
                title={String(word.weight)}
                onClick={() => toggle(id)}
              >
                {word.text}
              </button>
            ) : (
              <span className={wordClasses} data-level={levelOf(word.weight)} title={String(word.weight)}>
                {word.text}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
