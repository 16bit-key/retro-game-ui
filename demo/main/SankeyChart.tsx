import { useState } from 'react';
import { SankeyChart, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

const sankeyNodes = [
  { id: 'mine', label: 'Mine' },
  { id: 'farm', label: 'Farm' },
  { id: 'town', label: 'Town' },
  { id: 'port', label: 'Harbor' },
  { id: 'shop', label: 'Shop' },
  { id: 'ship', label: 'Ship' },
];

const sankeyLinks = [
  { source: 'mine', target: 'town', value: 8 },
  { source: 'mine', target: 'port', value: 3 },
  { source: 'farm', target: 'town', value: 6, tone: 'success' as const },
  { source: 'farm', target: 'port', value: 2, tone: 'warning' as const },
  { source: 'town', target: 'shop', value: 11 },
  { source: 'town', target: 'ship', value: 3, tone: 'danger' as const },
  { source: 'port', target: 'ship', value: 5 },
];

export const meta: DemoSectionMeta = { order: 410 };

export default function SankeyChartSection() {
  const [sankeySelected, setSankeySelected] = useState<string | null>(null);
  return (
    <section className="demo-section">
      <h2>SankeyChart</h2>
      <Window title="Flow of luggage">
        <div className="demo-stack">
          <SankeyChart
            aria-label="Flow of luggage"
            nodes={sankeyNodes}
            links={sankeyLinks}
            selected={sankeySelected}
            onSelectedChange={setSankeySelected}
          />
          <span>Chosen place: {sankeySelected ?? 'None'}</span>
          <SankeyChart aria-label="Disabled diagram" nodes={sankeyNodes} links={sankeyLinks} disabled />
        </div>
      </Window>
    </section>
  );
}
