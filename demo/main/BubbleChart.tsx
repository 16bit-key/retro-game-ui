import { useState } from 'react';
import { BubbleChart, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

const TOWNS = [
  { id: 'fire', label: 'Land of Fire', x: 10, y: 20, size: 100, series: 'North' },
  { id: 'water', label: 'Water Town', x: 30, y: 60, size: 40, series: 'South' },
  { id: 'wind', label: 'Windy Village', x: 50, y: 35, size: 20, series: 'North' },
  { id: 'earth', label: 'Earthen Castle', x: 70, y: 80, size: 70, series: 'East' },
  { id: 'moon', label: 'Moon Fortress', x: 85, y: 50, size: 10, series: 'South', disabled: true },
];

export const meta: DemoSectionMeta = { order: 380 };

export default function BubbleChartSection() {
  const [town, setTown] = useState<string | null>('water');
  return (
    <section className="demo-section">
      <h2>BubbleChart</h2>
      <Window title="Bubble chart">
        <div style={{ display: 'grid', gap: '8px' }}>
          <BubbleChart
            aria-label="Distribution of towns (x: distance, y: headcount, size: number of items)"
            data={TOWNS}
            xLabel="Distance"
            yLabel="Headcount"
            selected={town}
            onSelectedChange={setTown}
          />
          <BubbleChart aria-label="Example with size only" data={TOWNS.slice(0, 2)} defaultSelected="fire" />
          <BubbleChart aria-label="Example that cannot be used" data={TOWNS} disabled />
        </div>
      </Window>
    </section>
  );
}
