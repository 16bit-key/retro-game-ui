import { useState } from 'react';
import { Treemap, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 460 };

export default function TreemapSection() {
  const [territory, setTerritory] = useState<string | null>('forest');
  return (
    <section className="demo-section">
      <h2>Treemap</h2>
      <Window title="Territory (compare by area)">
        <div className="demo-stack">
          <Treemap
            aria-label="Size of the territory"
            value={territory}
            onValueChange={setTerritory}
            nodes={[
              {
                id: 'north',
                label: 'Northern Land',
                children: [
                  { id: 'forest', label: 'Forest', value: 40 },
                  { id: 'lake', label: 'Lake', value: 18 },
                  { id: 'tower', label: 'Tower', value: 9, tone: 'danger' },
                ],
              },
              { id: 'village', label: 'Village', value: 30, tone: 'success' },
              { id: 'field', label: 'Field', value: 22 },
              { id: 'mine', label: 'Mine', value: 14, tone: 'warning' },
              { id: 'ruin', label: 'Ruins', value: 8, disabled: true },
            ]}
          />
          <span>Chosen place: {territory ?? 'None'}</span>
          <Treemap
            aria-label="Display only"
            aspectRatio={3}
            nodes={[
              { id: 'a', label: 'Weapon', value: 50 },
              { id: 'b', label: 'Armor', value: 30 },
              { id: 'c', label: 'Items', value: 20 },
            ]}
          />
          <Treemap
            aria-label="Disabled territory"
            disabled
            onValueChange={() => {}}
            nodes={[
              { id: 'a', label: 'Forest', value: 3 },
              { id: 'b', label: 'Village', value: 2 },
            ]}
          />
        </div>
      </Window>
    </section>
  );
}
