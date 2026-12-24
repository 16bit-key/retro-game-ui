import { useId, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { DEFAULT_WEEKDAYS, addMonths, monthWeeks, parseMonth, rotateWeekdays, toMonth, todayIso } from './dateUtils';
import type { GridDay } from './dateUtils';

export type CalendarDay = {
  /** 'YYYY-MM-DD'. */
  date: string;
  /** Day (1–31). */
  day: number;
  /** Outside the displayed month (a day of the previous or next month). */
  outside: boolean;
  today: boolean;
};

/** @internal For sharing between Calendar and DatePicker (not public API). */
export type MonthGridProps = {
  year: number;
  month: number;
  weekdays: string[];
  weekStart: number;
  showOutsideDays: boolean;
  today: string;
  /** Contents of the day cell. */
  renderCell: (day: CalendarDay) => ReactNode;
  /** Attributes added to the day cell (for expressing state). */
  cellProps?: (day: CalendarDay) => HTMLAttributes<HTMLTableCellElement>;
  labelledBy?: string;
};

/**
 * Month grid shared by Calendar and DatePicker (internal use). Weekday headings + a row per week.
 * @internal
 */
export function MonthGrid({
  year,
  month,
  weekdays,
  weekStart,
  showOutsideDays,
  today,
  renderCell,
  cellProps,
  labelledBy,
}: MonthGridProps) {
  const heads = rotateWeekdays(weekdays, weekStart);
  return (
    <table className="rgu-calendar__grid" role="grid" aria-labelledby={labelledBy}>
      <thead>
        <tr>
          {heads.map((w, i) => (
            <th key={i} scope="col" className="rgu-calendar__weekday">
              {w}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {monthWeeks(year, month, weekStart).map((week) => (
          <tr key={week[0]!.date}>
            {week.map((cell: GridDay) => {
              const info: CalendarDay = { ...cell, today: cell.date === today };
              const hidden = cell.outside && !showOutsideDays;
              return (
                <td
                  key={cell.date}
                  role="gridcell"
                  className="rgu-calendar__cell"
                  data-outside={cell.outside ? 'true' : undefined}
                  data-today={info.today ? 'true' : undefined}
                  {...(hidden ? {} : cellProps?.(info))}
                >
                  {hidden ? null : renderCell(info)}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export type CalendarProps = {
  /** Month to display, 'YYYY-MM'. Controlled mode when set (month navigation is received through onMonthChange). */
  month?: string;
  /** Initial month in uncontrolled mode (this month if omitted). */
  defaultMonth?: string;
  onMonthChange?: (month: string) => void;
  /** Shows the previous/next month navigation buttons. */
  showNav?: boolean;
  /** Contents of the day cell. If omitted, the day number. It holds no selection (selection is DatePicker's job). */
  renderDay?: (day: CalendarDay) => ReactNode;
  /** Weekday headings (7 elements, starting from Sunday. Default is one Japanese character each). */
  weekdays?: string[];
  /** Weekday on which the week starts (0=Sunday to 6=Saturday, default 0). */
  weekStart?: number;
  /** Shows days of the previous and next months (default true). */
  showOutsideDays?: boolean;
  /** String of the month heading (default is like "2026年12月"). */
  formatMonth?: (year: number, month: number) => string;
  prevLabel?: string;
  nextLabel?: string;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

const defaultFormatMonth = (y: number, m: number) => `${y}年${m}月`;

/** Month-view calendar (a display component). Arbitrary content can be placed in day cells. */
export function Calendar({
  month,
  defaultMonth,
  onMonthChange,
  showNav = false,
  renderDay,
  weekdays = DEFAULT_WEEKDAYS,
  weekStart = 0,
  showOutsideDays = true,
  formatMonth = defaultFormatMonth,
  prevLabel = '前の月',
  nextLabel = '次の月',
  className,
  id,
  ...rest
}: CalendarProps) {
  const generated = useId();
  const baseId = id ?? generated;
  const titleId = `${baseId}-title`;
  const today = todayIso();
  const [inner, setInner] = useState(() => parseMonth(defaultMonth) ?? parseMonth(today.slice(0, 7))!);
  const shown = (month !== undefined ? parseMonth(month) : null) ?? inner;

  const move = (delta: number) => {
    const next = addMonths(shown.y, shown.m, delta);
    if (month === undefined) setInner(next);
    onMonthChange?.(toMonth(next.y, next.m));
  };

  return (
    <div {...rest} id={baseId} className={['rgu-calendar', className].filter(Boolean).join(' ')}>
      <div className="rgu-calendar__head">
        {showNav && (
          <button type="button" className="rgu-calendar__nav" aria-label={prevLabel} onClick={() => move(-1)}>
            {'◀'}
          </button>
        )}
        <span id={titleId} className="rgu-calendar__title" aria-live="polite">
          {formatMonth(shown.y, shown.m)}
        </span>
        {showNav && (
          <button type="button" className="rgu-calendar__nav" aria-label={nextLabel} onClick={() => move(1)}>
            {'▶'}
          </button>
        )}
      </div>
      <MonthGrid
        year={shown.y}
        month={shown.m}
        weekdays={weekdays}
        weekStart={weekStart}
        showOutsideDays={showOutsideDays}
        today={today}
        labelledBy={titleId}
        renderCell={(day) => (renderDay ? renderDay(day) : day.day)}
      />
    </div>
  );
}
