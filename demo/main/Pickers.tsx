import { useState } from 'react';
import { Badge, Calendar, ColorPicker, DatePicker, TimePicker, Window } from '../../src/index';
import type { DateRange } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 140 };

export default function PickersSection() {
  const [color, setColor] = useState('#2848c8');
  const [day, setDay] = useState<string | null>(null);
  const [period, setPeriod] = useState<DateRange>({ start: null, end: null });
  const [pickedMonth, setPickedMonth] = useState<string | null>(null);
  const [pickedYear, setPickedYear] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>('09:30');
  return (
    <section className="demo-section">
      <h2>Pickers (color, date, time, calendar)</h2>
      <Window title="Choose (picker)">
        <div className="demo-stack">
          <ColorPicker label="Color" value={color} onValueChange={setColor} />
          <span>Current color: {color}</span>
          <ColorPicker label="Color (no opacity)" alpha={false} defaultValue="#28a838" />
          <ColorPicker label="Disabled color" disabled defaultValue="#d02818" />
          <DatePicker aria-label="Date" value={day} onValueChange={setDay} />
          <span>Chosen day: {day ?? 'None'}</span>
          <DatePicker range aria-label="Period" value={period} onValueChange={setPeriod} />
          <span>Chosen period: {period.start ?? '—'} to {period.end ?? '—'}</span>
          <DatePicker view="month" aria-label="Moon" value={pickedMonth} onValueChange={setPickedMonth} />
          <span>Chosen month: {pickedMonth ?? 'None'}</span>
          <DatePicker view="year" aria-label="Year" value={pickedYear} onValueChange={setPickedYear} />
          <span>Chosen year: {pickedYear ?? 'None'}</span>
          <DatePicker aria-label="Disabled date" disabled />
          <TimePicker label="Time" value={time} onValueChange={setTime} minuteStep={5} />
          <span>Chosen time: {time ?? 'None'}</span>
          <TimePicker label="Disabled time" disabled />
          <Calendar
            showNav
            aria-label="Plan"
            renderDay={(d) => (
              <>
                <span>{d.day}</span>
                {d.day % 7 === 0 && !d.outside ? <Badge>Plan</Badge> : null}
              </>
            )}
          />
        </div>
      </Window>
    </section>
  );
}
