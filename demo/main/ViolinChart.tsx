import { ViolinChart, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 420 };

export default function ViolinChartSection() {
  return (
    <section className="demo-section">
      <h2>ViolinChart (violin plot)</h2>
      <Window title="Shape of the distribution">
        <div className="demo-stack">
          <ViolinChart
            aria-label="Distribution of combat power by class"
            domain={[0, 100]}
            data={[
              { label: 'Warrior', values: [30, 35, 40, 42, 45, 48, 50, 52, 55, 58, 60, 62, 70] },
              { label: 'Mage', values: [10, 15, 18, 20, 22, 25, 28, 30, 55, 58, 60, 62] },
              { label: 'Cleric', values: [25, 30, 35, 38, 40, 41, 42, 45, 50, 65] },
              { label: 'Merchant', values: [] },
            ]}
          />
        </div>
      </Window>
    </section>
  );
}
