import { useId, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type ExpansionPanelItem = { value: string; title: ReactNode; content: ReactNode; disabled?: boolean };

export type ExpansionPanelsProps = {
  items: ExpansionPanelItem[];
  /** When true, multiple panels can be open at once. By default only one opens. */
  multiple?: boolean;
  /** Array of values of the open panels. When given, the component is controlled. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'>;

/** Group of expandable panels. The heading button toggles each panel and the arrow symbol rotates when open. Single-open (default) and multi-open variants. */
export function ExpansionPanels({
  items,
  multiple = false,
  value,
  defaultValue = [],
  onValueChange,
  className,
  ...rest
}: ExpansionPanelsProps) {
  const baseId = useId();
  const [inner, setInner] = useState<string[]>(defaultValue);
  const classes = ['rgu-expansion', className].filter(Boolean).join(' ');
  const current = value !== undefined ? value : inner;
  // In single mode, only the first item is treated as open.
  const openSet = multiple ? current : current.slice(0, 1);

  const toggle = (v: string) => {
    const isOpen = openSet.includes(v);
    const next = isOpen ? openSet.filter((x) => x !== v) : multiple ? [...openSet, v] : [v];
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  return (
    <div {...rest} className={classes}>
      {items.map((item, index) => {
        const isOpen = openSet.includes(item.value);
        const headId = `${baseId}-head-${index}`;
        const bodyId = `${baseId}-body-${index}`;
        return (
          <div key={item.value} className="rgu-expansion__item">
            <h3 className="rgu-expansion__heading">
              <button
                type="button"
                id={headId}
                className="rgu-expansion__header"
                aria-expanded={isOpen}
                aria-controls={bodyId}
                disabled={item.disabled}
                onClick={() => toggle(item.value)}
              >
                <span className="rgu-expansion__arrow" aria-hidden="true" />
                {item.title}
              </button>
            </h3>
            <div id={bodyId} role="region" aria-labelledby={headId} hidden={!isOpen} className="rgu-expansion__body">
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
