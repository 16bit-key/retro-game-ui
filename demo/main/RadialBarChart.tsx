import { RadialBarChart, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 350 };

export default function RadialBarChartSection() {
  return (
    <section className="demo-section">
      <h2>Chart (radial bar chart)</h2>
      <Window title="Status">
        <div className="demo-stack">
          <RadialBarChart
            aria-label="Status ratio"
            data={[
              { label: 'HP', value: 82 },
              { label: 'MP', value: 35 },
              { label: 'EX', value: 12, tone: 'danger' },
            ]}
          />
          <RadialBarChart aria-label="Disabled graph" disabled data={[{ label: 'HP', value: 60 }]} />
        </div>
      </Window>
    </section>
  );
}
