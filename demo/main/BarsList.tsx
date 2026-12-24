import { BarsList, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 430 };

export default function BarsListSection() {
  return (
    <section className="demo-section">
      <h2>Bar list (a list of named bars)</h2>
      <Window title="Ranking">
        <div className="demo-stack">
          <BarsList
            aria-label="Defeat count"
            items={[
              { name: 'Slime', value: 120 },
              { name: 'Goblin', value: 84 },
              { name: 'Ghost', value: 40, tone: 'warning' },
              { name: 'Dragon', value: 12, tone: 'danger' },
            ]}
            formatValue={(v) => `${v} foes`}
          />
          <BarsList
            aria-label="Ratio (no value)"
            items={[
              { name: 'A', value: 3 },
              { name: 'B', value: 1 },
            ]}
            max={4}
            showValue={false}
          />
        </div>
      </Window>
    </section>
  );
}
