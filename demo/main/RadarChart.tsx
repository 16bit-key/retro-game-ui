import { RadarChart, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

const radarAxes = [
  { label: 'Strength' },
  { label: 'Magic power' },
  { label: 'Stamina' },
  { label: 'Wisdom' },
  { label: 'Agility' },
];

export const meta: DemoSectionMeta = { order: 370 };

export default function RadarChartSection() {
  return (
    <section className="demo-section">
      <h2>RadarChart</h2>
      <Window title="Status">
        <div className="demo-row">
          <RadarChart
            aria-label="Status (Hero)"
            axes={radarAxes}
            series={[{ name: 'Hero', values: [80, 55, 70, 40, 65] }]}
          />
          <RadarChart
            aria-label="Status comparison"
            axes={radarAxes}
            series={[
              { name: 'Hero', values: [80, 55, 70, 40, 65] },
              { name: 'Mage', values: [30, 90, 45, 85, 50] },
              { name: 'Warrior', values: [95, 20, 85, 25, 40] },
            ]}
          />
        </div>
      </Window>
    </section>
  );
}
