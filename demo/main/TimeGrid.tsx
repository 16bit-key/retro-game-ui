import { useState } from 'react';
import { Segmented, TimeGrid, Window } from '../../src/index';
import type { TimeGridColumn, TimeGridEvent, TimeGridView } from '../../src/index';
import type { DemoSectionMeta } from './shared';

const gridResources: TimeGridColumn[] = [
  { key: 'studio-a', label: 'Studio A', sublabel: '3 items' },
  { key: 'studio-b', label: 'Studio B', sublabel: '2 items' },
  { key: 'studio-c', label: 'Studio C', sublabel: '1 item' },
];

const gridResourceEvents: TimeGridEvent[] = [
  { id: 'r1', column: 'studio-a', start: 300, end: 420, label: 'Morning show', info: '4 items', tone: 'accent' },
  { id: 'r2', column: 'studio-a', start: 390, end: 480, label: 'Guest appearance', tone: 'warning' },
  { id: 'r3', column: 'studio-a', start: 720, end: 780, label: 'Daytime park', info: '1 item' },
  { id: 'r4', column: 'studio-b', start: 540, end: 600, label: 'Music', tone: 'success' },
  { id: 'r5', column: 'studio-b', start: 1500, end: 1560, label: 'A late-night story', tone: 'danger' },
  { id: 'r6', column: 'studio-c', start: 1080, end: 1200, label: 'Evening news', info: '2 items' },
];

const gridDays: TimeGridColumn[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => ({
  key: `d${i}`,
  label: d,
  sublabel: `12/${14 + i}`,
}));

const gridDayEvents: TimeGridEvent[] = gridDays.flatMap((d, i) => [
  { id: `${d.key}-m`, column: d.key, start: 360, end: 420, label: 'Morning', info: `${i + 1} items`, tone: 'accent' as const },
  { id: `${d.key}-n`, column: d.key, start: 1140, end: 1200 + (i % 3) * 30, label: 'Night' },
]);

export const meta: DemoSectionMeta = { order: 490 };

export default function TimeGridSection() {
  const [gridView, setGridView] = useState<TimeGridView>('resource');
  return (
    <section className="demo-section">
      <h2>Time-axis grid</h2>
      <Window title="Time grid">
        <div className="demo-stack">
          <Segmented
            aria-label="Display"
            options={[
              { value: 'resource', label: 'Resources' },
              { value: 'week', label: 'Week' },
              { value: 'day', label: 'Day' },
            ]}
            value={gridView}
            onValueChange={(v) => setGridView(v as TimeGridView)}
          />
          <TimeGrid
            aria-label="Program guide"
            style={{ maxHeight: 360 }}
            view={gridView}
            dayColumn="studio-b"
            columns={gridView === 'week' ? gridDays : gridResources}
            events={gridView === 'week' ? gridDayEvents : gridResourceEvents}
            dayStart={300}
            zoomLevels={[0.5, 1, 2]}
          />
        </div>
      </Window>
    </section>
  );
}
