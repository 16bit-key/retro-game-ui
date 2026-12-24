import { Heatmap, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 270 };

export default function HeatmapSection() {
  return (
    <section className="demo-section">
      <h2>Heatmap</h2>
      <Window title="Adventure log">
        <div className="demo-stack">
          <Heatmap
            caption="Defeats per month (blank means no data)"
            columns={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']}
            rows={['2025', '2026']}
            values={[
              [0, 12, 48, 96, 150, 210],
              [30, 75, null, 120, 180, 240],
            ]}
          />
          <Heatmap
            aria-label="Shading with no value"
            columns={['A', 'B', 'C']}
            rows={['1', '2']}
            values={[
              [1, 5, 9],
              [3, 7, 10],
            ]}
            showValues={false}
          />
        </div>
      </Window>
    </section>
  );
}
