import { useState } from 'react';
import { MonthGrid, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 500 };

export default function MonthGridSection() {
  const [monthDay, setMonthDay] = useState('2026-12-10');
  return (
    <section className="demo-section">
      <h2>Month grid</h2>
      <Window title="Calendar">
        <div className="demo-stack">
          <MonthGrid
            aria-label="Record of a walk"
            defaultMonth={{ year: 2026, month: 12 }}
            value={monthDay}
            onSelect={setMonthDay}
            items={{
              '2026-12-03': { count: 1, label: 'Park' },
              '2026-12-10': { count: 2, label: 'Riverside' },
              '2026-12-18': { count: 1 },
              '2026-12-24': { label: 'Sleep' },
            }}
            isDateDisabled={(d) => d === '2026-12-31'}
          />
          <span>Chosen day: {monthDay || 'None'}</span>
          <MonthGrid aria-label="Disabled calendar" defaultMonth={{ year: 2026, month: 12 }} disabled />
        </div>
      </Window>
    </section>
  );
}
