import { useEffect, useId, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent } from 'react';
import { MonthGrid } from './Calendar';
import {
  DEFAULT_WEEKDAYS,
  addDays,
  addMonths,
  parseIso,
  parseMonth,
  parseYear,
  pad,
  toIso,
  toMonth,
  todayIso,
} from './dateUtils';

export type DateRange = { start: string | null; end: string | null };
/** Smallest granularity that can be picked. day = day, month = month (value is 'YYYY-MM'), year = year (value is 'YYYY'). */
export type DatePickerView = 'day' | 'month' | 'year';

type Level = DatePickerView;

type CommonProps = {
  /** Minimum and maximum selectable (same format as the value: 'YYYY-MM-DD' for days, 'YYYY-MM' for months, 'YYYY' for years. Out-of-range values cannot be chosen). */
  min?: string;
  max?: string;
  /** Weekday headings (7 elements starting from Sunday. Default is one Japanese character each). */
  weekdays?: string[];
  /** Weekday on which the week starts (0 = Sunday to 6 = Saturday, default 0). */
  weekStart?: number;
  /** Headings for the 12 months (default is "1月" to "12月"). */
  monthLabels?: string[];
  prevLabel?: string;
  nextLabel?: string;
  disabled?: boolean;
  className?: string;
};

export type DatePickerSingleProps = CommonProps & {
  range?: false;
  /** 'YYYY-MM-DD' ('YYYY-MM' if view is month, 'YYYY' if year). When given, controlled mode. null means unselected. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  view?: DatePickerView;
};

export type DatePickerRangeProps = CommonProps & {
  /** Range selection (day granularity only). The first click sets the start date and the second sets the end date. */
  range: true;
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (value: DateRange) => void;
  view?: 'day';
};

export type DatePickerProps = (DatePickerSingleProps | DatePickerRangeProps) &
  Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'children'>;

const EMPTY_RANGE: DateRange = { start: null, end: null };
const COLS = 3;
const YEARS_PER_PAGE = 12;

const defaultMonthLabels = Array.from({ length: 12 }, (_, i) => `${i + 1}月`);

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

type ChoiceItem = { key: string; label: string; selected: boolean; current: boolean; disabled: boolean };

/** Month / year selection grid (3 columns). Arrow keys move, and Enter / Space (standard button behavior) select. */
function ChoiceGrid({
  items,
  onPick,
  ariaLabel,
}: {
  items: ChoiceItem[];
  onPick: (key: string) => void;
  ariaLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const stop = items.find((i) => i.key === focused) ?? items.find((i) => i.selected) ?? items.find((i) => i.current) ?? items[0];

  const handleKeyDown = (index: number) => (event: KeyboardEvent<HTMLButtonElement>) => {
    const deltas: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS };
    let target: number | undefined;
    if (event.key in deltas) target = index + deltas[event.key]!;
    else if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = items.length - 1;
    if (target === undefined) return;
    event.preventDefault();
    ref.current?.querySelectorAll<HTMLElement>('button')[target]?.focus();
  };

  return (
    <div ref={ref} role="group" aria-label={ariaLabel} className="rgu-datepicker__choices">
      {items.map((item, index) => (
        <button
          key={item.key}
          type="button"
          className="rgu-datepicker__choice"
          tabIndex={item === stop ? 0 : -1}
          aria-pressed={item.selected}
          aria-disabled={item.disabled ? true : undefined}
          data-current={item.current ? 'true' : undefined}
          onFocus={() => setFocused(item.key)}
          onKeyDown={handleKeyDown(index)}
          onClick={() => !item.disabled && onPick(item.key)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Date picker. Picks a day on a month-view calendar. Includes month navigation, today / selected-day styling, range selection (range), and month- / year-only (view).
 * The day grid supports arrow keys (±1 / ±7 days), Home/End (week edges), and PageUp/PageDown (±1 month).
 */
export function DatePicker(props: DatePickerProps) {
  const {
    min,
    max,
    weekdays = DEFAULT_WEEKDAYS,
    weekStart = 0,
    monthLabels = defaultMonthLabels,
    prevLabel = '前へ',
    nextLabel = '次へ',
    disabled = false,
    className,
    id,
    /* Value-related props are a discriminated union, so they are read via props. Here we only remove them from rest so they do not flow into the DOM */
    /* eslint-disable @typescript-eslint/no-unused-vars */
    range: _range,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    /* eslint-enable @typescript-eslint/no-unused-vars */
    view: viewProp,
    ...rest
  } = props;
  const isRange = props.range === true;
  const view: DatePickerView = isRange ? 'day' : (viewProp ?? 'day');

  const generated = useId();
  const baseId = id ?? generated;
  const titleId = `${baseId}-title`;
  const today = todayIso();
  const rootRef = useRef<HTMLDivElement>(null);

  // --- Value (controlled / uncontrolled). The internal representation is string | null for single, DateRange for range ---
  const [inner, setInner] = useState<string | null | DateRange>(
    () => props.defaultValue ?? (isRange ? EMPTY_RANGE : null),
  );
  const current = props.value !== undefined ? props.value : inner;
  const single = isRange ? null : ((current as string | null) ?? null);
  const rangeValue: DateRange = isRange ? ((current as DateRange) ?? EMPTY_RANGE) : EMPTY_RANGE;

  const emit = (next: string | DateRange) => {
    if (props.value === undefined) setInner(next);
    (props.onValueChange as ((v: string | DateRange) => void) | undefined)?.(next);
  };

  // --- Display position ---
  const anchor = isRange ? (rangeValue.start ?? rangeValue.end) : single;
  const initialYm = () => {
    const iso = parseIso(anchor);
    if (iso) return { y: iso.y, m: iso.m };
    const mo = parseMonth(anchor);
    if (mo) return mo;
    const yr = parseYear(anchor);
    if (yr !== null) return { y: yr, m: 1 };
    const t = parseIso(today)!;
    return { y: t.y, m: t.m };
  };
  const [shown, setShown] = useState(initialYm);
  const [level, setLevel] = useState<Level>(view);
  const [focusIso, setFocusIso] = useState<string | null>(null);
  const pendingFocus = useRef<string | null>(null);

  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    rootRef.current?.querySelector<HTMLElement>(`[data-date="${target}"]`)?.focus();
  });

  const outOfBounds = (key: string, cut: number) => {
    const k = key.slice(0, cut);
    return (min !== undefined && compare(k, min.slice(0, cut)) < 0) || (max !== undefined && compare(k, max.slice(0, cut)) > 0);
  };

  // --- Day selection ---
  const pickDay = (iso: string) => {
    if (disabled || outOfBounds(iso, 10)) return;
    if (!isRange) {
      emit(iso);
      return;
    }
    const { start, end } = rangeValue;
    if (start && !end) emit(compare(iso, start) < 0 ? { start: iso, end: start } : { start, end: iso });
    else emit({ start: iso, end: null });
  };

  const inRange = (iso: string) => {
    const { start, end } = rangeValue;
    return !!start && !!end && compare(iso, start) > 0 && compare(iso, end) < 0;
  };

  const moveFocus = (iso: string) => {
    const p = parseIso(iso)!;
    pendingFocus.current = iso;
    setFocusIso(iso);
    setShown({ y: p.y, m: p.m });
  };

  const handleDayKey = (iso: string) => (event: KeyboardEvent<HTMLButtonElement>) => {
    const p = parseIso(iso)!;
    const rowStart = (new Date(p.y, p.m - 1, p.d).getDay() - weekStart + 7) % 7;
    let target: string | undefined;
    switch (event.key) {
      case 'ArrowLeft':
        target = addDays(iso, -1);
        break;
      case 'ArrowRight':
        target = addDays(iso, 1);
        break;
      case 'ArrowUp':
        target = addDays(iso, -7);
        break;
      case 'ArrowDown':
        target = addDays(iso, 7);
        break;
      case 'Home':
        target = addDays(iso, -rowStart);
        break;
      case 'End':
        target = addDays(iso, 6 - rowStart);
        break;
      case 'PageUp':
      case 'PageDown': {
        const delta = event.key === 'PageUp' ? -1 : 1;
        const next = addMonths(p.y, p.m, delta);
        const last = new Date(next.y, next.m, 0).getDate();
        target = toIso(next.y, next.m, Math.min(p.d, last));
        break;
      }
      default:
        return;
    }
    event.preventDefault();
    moveFocus(target);
  };

  // --- Header (heading and previous/next navigation) ---
  const yearPageStart = shown.y - (shown.y % YEARS_PER_PAGE);
  const move = (delta: number) => {
    if (level === 'day') setShown(addMonths(shown.y, shown.m, delta));
    else if (level === 'month') setShown({ ...shown, y: shown.y + delta });
    else setShown({ ...shown, y: shown.y + delta * YEARS_PER_PAGE });
  };
  const title =
    level === 'day'
      ? `${shown.y}年${shown.m}月`
      : level === 'month'
        ? `${shown.y}年`
        : `${yearPageStart}〜${yearPageStart + YEARS_PER_PAGE - 1}年`;
  // Pressing the heading goes to the next coarser granularity (day -> month -> year).
  const canZoomOut = level !== 'year';
  const zoomOut = () => setLevel(level === 'day' ? 'month' : 'year');

  const classes = ['rgu-calendar', 'rgu-datepicker', className].filter(Boolean).join(' ');
  const todayParts = parseIso(today)!;

  // The day that serves as the entry point of the day grid (in order: focused, selected, today, first of the month)
  const monthPrefix = toMonth(shown.y, shown.m);
  const candidates = [focusIso, anchor, today, `${monthPrefix}-01`];
  const tabStop = candidates.find((c) => c && parseIso(c) && c.startsWith(monthPrefix)) ?? `${monthPrefix}-01`;

  let body;
  if (level === 'day') {
    body = (
      <MonthGrid
        year={shown.y}
        month={shown.m}
        weekdays={weekdays}
        weekStart={weekStart}
        showOutsideDays
        today={today}
        labelledBy={titleId}
        cellProps={(day) => ({
          'aria-selected':
            isRange
              ? day.date === rangeValue.start || day.date === rangeValue.end || inRange(day.date)
              : day.date === single,
          ...(isRange && inRange(day.date) ? { 'data-in-range': 'true' } : {}),
          ...(isRange && day.date === rangeValue.start ? { 'data-range-start': 'true' } : {}),
          ...(isRange && day.date === rangeValue.end ? { 'data-range-end': 'true' } : {}),
        } as HTMLAttributes<HTMLTableCellElement>)}
        renderCell={(day) => {
          const blocked = disabled || outOfBounds(day.date, 10);
          return (
            <button
              type="button"
              className="rgu-datepicker__day"
              data-date={day.date}
              tabIndex={day.date === tabStop ? 0 : -1}
              aria-disabled={blocked ? true : undefined}
              aria-current={day.today ? 'date' : undefined}
              aria-label={`${day.date.slice(0, 4)}年${Number(day.date.slice(5, 7))}月${day.day}日`}
              onFocus={() => setFocusIso(day.date)}
              onKeyDown={handleDayKey(day.date)}
              onClick={() => pickDay(day.date)}
            >
              {day.day}
            </button>
          );
        }}
      />
    );
  } else if (level === 'month') {
    const selectedMonth = view === 'month' ? single : null;
    body = (
      <ChoiceGrid
        ariaLabel={title}
        items={monthLabels.map((label, i) => {
          const key = toMonth(shown.y, i + 1);
          return {
            key,
            label,
            selected: key === selectedMonth,
            current: key === toMonth(todayParts.y, todayParts.m),
            disabled: disabled || outOfBounds(key, 7),
          };
        })}
        onPick={(key) => {
          if (view === 'month') emit(key);
          else {
            setShown({ y: shown.y, m: Number(key.slice(5)) });
            setLevel('day');
          }
        }}
      />
    );
  } else {
    const selectedYear = view === 'year' ? single : null;
    body = (
      <ChoiceGrid
        ariaLabel={title}
        items={Array.from({ length: YEARS_PER_PAGE }, (_, i) => {
          const year = yearPageStart + i;
          const key = pad(year, 4);
          return {
            key,
            label: String(year),
            selected: key === selectedYear,
            current: year === todayParts.y,
            disabled: disabled || outOfBounds(key, 4),
          };
        })}
        onPick={(key) => {
          if (view === 'year') emit(key);
          else {
            setShown({ ...shown, y: Number(key) });
            setLevel('month');
          }
        }}
      />
    );
  }

  return (
    <div
      {...rest}
      ref={rootRef}
      id={baseId}
      className={classes}
      data-disabled={disabled ? 'true' : undefined}
    >
      <div className="rgu-calendar__head">
        <button type="button" className="rgu-calendar__nav" aria-label={prevLabel} disabled={disabled} onClick={() => move(-1)}>
          {'◀'}
        </button>
        {canZoomOut ? (
          <button type="button" id={titleId} className="rgu-calendar__title rgu-datepicker__title" aria-live="polite" disabled={disabled} onClick={zoomOut}>
            {title}
          </button>
        ) : (
          <span id={titleId} className="rgu-calendar__title" aria-live="polite">
            {title}
          </span>
        )}
        <button type="button" className="rgu-calendar__nav" aria-label={nextLabel} disabled={disabled} onClick={() => move(1)}>
          {'▶'}
        </button>
      </div>
      {body}
    </div>
  );
}
