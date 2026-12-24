import { ThoughtChain, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 530 };

export default function ThoughtChainSection() {
  return (
    <section className="demo-section">
      <h2>Dialogue (chain of thought)</h2>
      <Window title="Thinking">
        <div className="demo-stack">
          <ThoughtChain
            aria-label="Steps of thought"
            defaultExpandedKeys={['think']}
            items={[
              { key: 'look', title: 'Examine', status: 'success', description: 'Check the map', content: 'Found the road to the eastern forest.' },
              { key: 'think', title: 'Think', status: 'running', description: 'Comparing candidates', content: 'Three proposals: the shortcut, the safe road, and the treasure road.' },
              { key: 'answer', title: 'Answer' },
              { key: 'fail', title: 'Try', status: 'error', content: 'The bridge had fallen.' },
            ]}
          />
        </div>
      </Window>
    </section>
  );
}
