import { useId } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export type BarsListTone = 'normal' | 'warning' | 'danger';

export type BarsListItem = {
  /** Identifier of the item. Uses the index in the order if omitted. */
  key?: string;
  name: ReactNode;
  value: number;
  /** Tone for each item. If omitted, the tone of the whole list. */
  tone?: BarsListTone;
};

export type BarsListProps = {
  items: BarsListItem[];
  /** Reference value for the bar length. If omitted, the maximum of items. If 0 or less, the ratio is 0. */
  max?: number;
  /** Default tone for the whole list. Default normal. */
  tone?: BarsListTone;
  /** Whether to show the value. Default true. */
  showValue?: boolean;
  /** Formatter for the displayed value. If omitted, the number is shown as is. */
  formatValue?: (value: number, item: BarsListItem) => ReactNode;
} & Omit<HTMLAttributes<HTMLUListElement>, 'children'>;

/** List of bars with a name and a value. Used for comparing the size of numbers. */
export function BarsList({
  items,
  max,
  tone = 'normal',
  showValue = true,
  formatValue,
  className,
  ...rest
}: BarsListProps) {
  const baseId = useId();
  const clean = items.map((it) => (Number.isFinite(it.value) ? Math.max(it.value, 0) : 0));
  const base = max ?? Math.max(0, ...clean);
  const valid = Number.isFinite(base) && base > 0;
  const classes = ['rgu-bars-list', className].filter(Boolean).join(' ');
  return (
    <ul {...rest} className={classes}>
      {items.map((item, i) => {
        const itemKey = item.key ?? String(i);
        const now = valid ? Math.min(clean[i] ?? 0, base) : 0;
        const percent = valid ? (now / base) * 100 : 0;
        const nameId = `${baseId}-${itemKey}`;
        return (
          <li key={itemKey} className={`rgu-bars-list__item rgu-bars-list__item--${item.tone ?? tone}`}>
            <span id={nameId} className="rgu-bars-list__name">
              {item.name}
            </span>
            <div
              role="meter"
              aria-labelledby={nameId}
              aria-valuemin={0}
              aria-valuemax={valid ? base : 0}
              aria-valuenow={now}
              className="rgu-bars-list__track"
            >
              <div className="rgu-bars-list__fill" style={{ width: `${percent}%` }} />
            </div>
            {showValue && (
              <span className="rgu-bars-list__value">{formatValue ? formatValue(item.value, item) : item.value}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
