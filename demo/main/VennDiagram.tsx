import { useState } from 'react';
import { VennDiagram, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 510 };

export default function VennDiagramSection() {
  const [vennRegion, setVennRegion] = useState<string | null>('a,b');
  return (
    <section className="demo-section">
      <h2>Diagram (Venn diagram)</h2>
      <Window title="Attribute overlap">
        <div className="demo-stack">
          <VennDiagram
            aria-label="Two sets"
            sets={[
              { id: 'a', label: 'Fire' },
              { id: 'b', label: 'Ice' },
            ]}
            intersections={[{ sets: ['a', 'b'], label: 3 }]}
          />
          <VennDiagram
            aria-label="Three sets (regions are selectable)"
            selectable
            value={vennRegion}
            onValueChange={setVennRegion}
            sets={[
              { id: 'a', label: 'Fire' },
              { id: 'b', label: 'Ice' },
              { id: 'c', label: 'Electric' },
            ]}
            intersections={[
              { sets: ['a', 'b'], label: 2 },
              { sets: ['a', 'c'], label: 1 },
              { sets: ['b', 'c'], label: 4 },
              { sets: ['a', 'b', 'c'], label: 1 },
            ]}
          />
          <span>Selected area: {vennRegion ?? 'None'}</span>
          <VennDiagram
            aria-label="Disabled diagram"
            selectable
            disabled
            sets={[
              { id: 'a', label: 'Fire' },
              { id: 'b', label: 'Ice' },
            ]}
            intersections={[{ sets: ['a', 'b'], label: 3 }]}
          />
        </div>
      </Window>
    </section>
  );
}
