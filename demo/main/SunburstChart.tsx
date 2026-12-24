import { useState } from 'react';
import { SunburstChart, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 570 };

export default function SunburstChartSection() {
  const [slice, setSlice] = useState<string | null>(null);
  const sunburstData = [
    {
      name: 'Magic',
      children: [
        { name: 'Fire', value: 30 },
        { name: 'Ice', value: 18 },
        { name: 'Thunder', value: 12 },
      ],
    },
    {
      name: 'Weapon',
      children: [
        { name: 'Sword', value: 24, id: 'sword' },
        { name: 'Axe', value: 14 },
      ],
    },
    { name: 'Items', value: 20 },
    {
      name: 'Armor',
      children: [
        {
          name: 'Armor',
          children: [
            { name: 'Iron', value: 8 },
            { name: 'Steel', value: 6 },
          ],
        },
        { name: 'Shield', value: 8 },
      ],
    },
  ];
  return (
    <section className="demo-section">
      <h2>Chart (sunburst chart)</h2>
      <Window title="Item breakdown">
        <div className="demo-stack">
          <SunburstChart aria-label="Breakdown of items" data={sunburstData} value={slice} onValueChange={setSlice} />
          <span>Chosen section: {slice ?? 'None'}</span>
          <SunburstChart aria-label="Disabled breakdown" data={sunburstData} disabled />
        </div>
      </Window>
    </section>
  );
}
