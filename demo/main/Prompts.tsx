import { useState } from 'react';
import { Prompts, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 580 };

export default function PromptsSection() {
  const [asked, setAsked] = useState('');
  return (
    <section className="demo-section">
      <h2>Suggested candidates (prompt)</h2>
      <Window title="Next step">
        <div className="demo-stack">
          <Prompts
            title="What will you do?"
            items={[
              { key: 'status', label: 'View strength', description: 'Show status' },
              { key: 'magic', label: 'View magic', disabled: true },
              { key: 'item', label: 'View items' },
            ]}
            onItemClick={(item) => setAsked(item.key)}
          />
          <span>Chosen candidate: {asked || 'None'}</span>
          <Prompts
            vertical
            items={[
              { key: 'save', label: 'Record it' },
              { key: 'quit', label: 'Cancel' },
            ]}
          />
          <Prompts disabled items={[{ key: 'x', label: 'Disabled candidate' }]} />
        </div>
      </Window>
    </section>
  );
}
