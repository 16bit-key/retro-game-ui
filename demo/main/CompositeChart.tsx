import { CompositeChart, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 390 };

export default function CompositeChartSection() {
  return (
    <section className="demo-section">
      <h2>Chart (composite chart)</h2>
      <Window title="Battle record graph">
        <div className="demo-stack">
          <CompositeChart
            aria-label="Defeats, experience, and achievement rate per month"
            categories={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']}
            series={[
              { key: 'win', name: 'Defeat count', type: 'bar', data: [12, 19, 8, 24, 17, 30] },
              { key: 'exp', name: 'Experience', type: 'area', data: [40, 55, 38, 70, 62, 90] },
              { key: 'rate', name: 'Achievement rate (%)', type: 'line', axis: 'right', data: [30, 45, null, 60, 72, 88] },
            ]}
          />
          <CompositeChart
            aria-label="Disabled graph"
            categories={['A', 'B', 'C']}
            series={[
              { key: 'a', name: 'Steps', type: 'bar', data: [3, 5, 2] },
              { key: 'b', name: 'Rest', type: 'line', data: [1, 2, 4] },
            ]}
            defaultHiddenKeys={['b']}
            disabled
          />
        </div>
      </Window>
    </section>
  );
}
