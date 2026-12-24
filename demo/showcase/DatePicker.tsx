import { useState } from 'react';
import { DatePicker } from '../../src/index';
import type { DateRange } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'picker', order: 20 };

export default function DatePickerCell() {
  const [day, setDay] = useState<string | null>(null);
  const [period, setPeriod] = useState<DateRange>({ start: null, end: null });
  const [month, setMonth] = useState<string | null>(null);
  const [year, setYear] = useState<string | null>(null);
  return (
    <Cell name="DatePicker">
      <div className="sc-stack">
        <DatePicker aria-label="Date" value={day} onValueChange={setDay} />
        <span>Chosen day: {day ?? 'None'}</span>
        <DatePicker range aria-label="Period" value={period} onValueChange={setPeriod} />
        <span>Period: {period.start ?? '—'} to {period.end ?? '—'}</span>
        <DatePicker view="month" aria-label="Moon" value={month} onValueChange={setMonth} />
        <DatePicker view="year" aria-label="Year" value={year} onValueChange={setYear} />
      </div>
    </Cell>
  );
}
