import { BoxPlot, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 450 };

export default function BoxPlotSection() {
  return (
    <section className="demo-section">
      <h2>BoxPlot (box-and-whisker plot)</h2>
      <Window title="Distribution">
        <div className="demo-stack">
          <BoxPlot
            aria-label="Combat power by class"
            data={[
              { label: 'Warrior', min: 20, q1: 35, median: 48, q3: 62, max: 80, outliers: [95] },
              { label: 'Mage', min: 10, q1: 22, median: 30, q3: 45, max: 58 },
              { label: 'Cleric', min: 15, q1: 25, median: 38, q3: 50, max: 65, outliers: [5, 90] },
            ]}
            domain={[0, 100]}
          />
        </div>
      </Window>
    </section>
  );
}
