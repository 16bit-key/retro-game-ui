import { useEffect, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';

/** The month to display. month is 1–12. */
export type MonthGridMonth = { year: number; month: number };

/** Information placed in a cell. count is a number of items, label is a short label. */
export type MonthGridItem = { count?: number; label?: ReactNode };

export type MonthGridProps = {
  /** When set, the month is controlled (the consumer owns the displayed month). */
  month?: MonthGridMonth;
  /** Initial displayed month in uncontrolled mode (the selected date if omitted, otherwise this month). */
  defaultMonth?: MonthGridMonth;
  /** Called when the displayed month changes (previous/next month, keyboard). */
  onMonthChange?: (month: MonthGridMonth) => void;
  /** Selected date (YYYY-MM-DD). Controlled selection mode when set. */
  value?: string;
  /** Initial selected date in uncontrolled mode. */
  defaultValue?: string;
  /** Called with the date (YYYY-MM-DD) when a cell is chosen (click, Enter / Space). */
  onSelect?: (date: string) => void;
  /** Count and short label to place in cells, keyed by date (YYYY-MM-DD). */
  items?: Record<string, MonthGridItem>;
  /** Weekday on which the week starts (0=Sunday to 6=Saturday). Default 0. */
  weekStartsOn?: number;
  /** Weekday headings (7 elements, starting from Sunday). */
  weekdayLabels?: readonly string[];
  /** Format of the heading (year and month). */
  formatTitle?: (month: MonthGridMonth) => ReactNode;
  /** Label of the previous-month button. */
  prevLabel?: string;
  /** Label of the next-month button. */
  nextLabel?: string;
  /** Specifies days that cannot be chosen. */
  isDateDisabled?: (date: string) => boolean;
  /** Disables the whole component. */
  disabled?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'onSelect'>;

const DEFAULT_WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'] as const;

const pad = (n: number) => String(n).padStart(2, '0');
const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = (key: string): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return toKey(d) === key ? d : null;
};
const shiftMonth = ({ year, month }: MonthGridMonth, step: number): MonthGridMonth => {
  const d = new Date(year, month - 1 + step, 1);
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
};
const addDays = (key: string, days: number) => {
  const d = fromKey(key)!;
  d.setDate(d.getDate() + days);
  return toKey(d);
};

/** A component (role=grid) that lists a month's date cells as a matrix (weeks × weekdays). Cells can carry a count and a short label. Arrow keys move between days (crossing a month boundary also moves the displayed month), PageUp / PageDown go to the previous / next month, and Enter / Space selects. */
export function MonthGrid({
  month,
  defaultMonth,
  onMonthChange,
  value,
  defaultValue,
  onSelect,
  items,
  weekStartsOn = 0,
  weekdayLabels = DEFAULT_WEEKDAYS,
  formatTitle = ({ year, month: m }) => `${year}年${m}月`,
  prevLabel = '前の月',
  nextLabel = '次の月',
  isDateDisabled,
  disabled = false,
  className,
  onKeyDown,
  ...rest
}: MonthGridProps) {
  const [innerValue, setInnerValue] = useState<string | undefined>(defaultValue);
  const selected = value !== undefined ? value : innerValue;
  const [innerMonth, setInnerMonth] = useState<MonthGridMonth>(() => {
    if (defaultMonth) return defaultMonth;
    const base = (selected && fromKey(selected)) || new Date();
    return { year: base.getFullYear(), month: base.getMonth() + 1 };
  });
  const shown = month ?? innerMonth;
  const [focusKey, setFocusKey] = useState<string | undefined>(undefined);
  const gridRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<string | undefined>(undefined);
  const classes = ['rgu-month-grid', className].filter(Boolean).join(' ');
  const start = ((weekStartsOn % 7) + 7) % 7;

  const changeMonth = (next: MonthGridMonth) => {
    if (month === undefined) setInnerMonth(next);
    onMonthChange?.(next);
  };

  // Cells for 6 weeks (the matrix is filled with days from the adjacent months too).
  const first = new Date(shown.year, shown.month - 1, 1);
  const lead = (first.getDay() - start + 7) % 7;
  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(shown.year, shown.month - 1, 1 - lead + i);
    return { key: toKey(d), day: d.getDate(), outside: d.getMonth() !== shown.month - 1 };
  });
  const weeks = [0, 1, 2, 3, 4, 5].map((w) => cells.slice(w * 7, w * 7 + 7));
  const heads = Array.from({ length: 7 }, (_, i) => weekdayLabels[(start + i) % 7] ?? '');

  const cellDisabled = (key: string) => disabled || !!isDateDisabled?.(key);
  const inMonth = (key: string) => cells.some((c) => c.key === key && !c.outside);
  // Where Tab lands: the most recently focused day → the selected day → the first of the month. If outside the displayed month or disabled, the next candidate; last, the first enabled day in the month.
  // Individually disabled days can still receive focus via aria-disabled, so the most recently focused day is kept even if it is disabled.
  const tabKey = disabled
    ? undefined
    : (focusKey && inMonth(focusKey) ? focusKey : undefined) ??
      [selected, toKey(first)].find((k) => k && inMonth(k) && !cellDisabled(k)) ??
      cells.find((c) => !c.outside && !cellDisabled(c.key))?.key;

  useEffect(() => {
    const key = pendingFocus.current;
    if (!key) return;
    const el = gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${key}"]`);
    if (el) el.focus();
    // Do not keep it either when the destination was not rendered (e.g. in controlled mode the consumer ignored the month change).
    pendingFocus.current = undefined;
  });

  const choose = (key: string) => {
    if (cellDisabled(key)) return;
    if (value === undefined) setInnerValue(key);
    setFocusKey(key);
    onSelect?.(key);
  };

  const focusDate = (key: string) => {
    const d = fromKey(key)!;
    if (d.getFullYear() !== shown.year || d.getMonth() + 1 !== shown.month) {
      changeMonth({ year: d.getFullYear(), month: d.getMonth() + 1 });
    }
    setFocusKey(key);
    pendingFocus.current = key;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;
    const current = (event.target as HTMLElement).closest<HTMLElement>('[data-date]')?.dataset.date;
    if (!current) return;
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (event.key in steps) {
      event.preventDefault();
      focusDate(addDays(current, steps[event.key]!));
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const col = (fromKey(current)!.getDay() - start + 7) % 7;
      focusDate(addDays(current, event.key === 'Home' ? -col : 6 - col));
    } else if (event.key === 'PageUp' || event.key === 'PageDown') {
      event.preventDefault();
      const d = fromKey(current)!;
      const target = new Date(d.getFullYear(), d.getMonth() + (event.key === 'PageUp' ? -1 : 1), 1);
      const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
      target.setDate(Math.min(d.getDate(), last));
      focusDate(toKey(target));
    }
  };

  return (
    <div {...rest} className={classes} onKeyDown={handleKeyDown}>
      <div className="rgu-month-grid__header">
        <button
          type="button"
          className="rgu-month-grid__nav"
          aria-label={prevLabel}
          disabled={disabled}
          onClick={() => changeMonth(shiftMonth(shown, -1))}
        >
          ◀
        </button>
        <div className="rgu-month-grid__title" aria-live="polite">
          {formatTitle(shown)}
        </div>
        <button
          type="button"
          className="rgu-month-grid__nav"
          aria-label={nextLabel}
          disabled={disabled}
          onClick={() => changeMonth(shiftMonth(shown, 1))}
        >
          ▶
        </button>
      </div>
      <div ref={gridRef} role="grid" className="rgu-month-grid__grid" aria-disabled={disabled ? true : undefined}>
        <div role="row" className="rgu-month-grid__row">
          {heads.map((label, i) => (
            <div key={i} role="columnheader" className="rgu-month-grid__weekday">
              {label}
            </div>
          ))}
        </div>
        {weeks.map((week) => (
          <div key={week[0]!.key} role="row" className="rgu-month-grid__row">
            {week.map((cell) => {
              const item = items?.[cell.key];
              const isSelected = cell.key === selected;
              return (
                <div key={cell.key} role="gridcell" aria-selected={isSelected} className="rgu-month-grid__cell-wrap">
                  <button
                    type="button"
                    className="rgu-month-grid__cell"
                    data-date={cell.key}
                    data-outside={cell.outside ? '' : undefined}
                    aria-current={isSelected ? 'date' : undefined}
                    disabled={disabled}
                    aria-disabled={!disabled && cellDisabled(cell.key) ? true : undefined}
                    tabIndex={cell.key === tabKey ? 0 : -1}
                    onClick={() => choose(cell.key)}
                  >
                    <span className="rgu-month-grid__day">{cell.day}</span>
                    {item?.count !== undefined && item.count > 0 && (
                      <span className="rgu-month-grid__count">{item.count}</span>
                    )}
                    {item?.label !== undefined && <span className="rgu-month-grid__label">{item.label}</span>}
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
