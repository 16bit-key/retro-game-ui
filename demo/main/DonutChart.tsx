import { useState } from 'react';
import { DonutChart, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 340 };

export default function DonutChartSection() {
  const donutData = [
    { label: 'Fight', value: 50 },
    { label: 'Magic', value: 30 },
    { label: 'Items', value: 15 },
    { label: 'Run away', value: 5 },
  ];
  const [donutActive, setDonutActive] = useState<number | null>(null);
  return (
    <section className="demo-section">
      <h2>Chart (donut)</h2>
      <Window title="Battle record">
        <div className="demo-stack">
          <DonutChart aria-label="Breakdown of actions" data={donutData} activeIndex={donutActive} onActiveIndexChange={setDonutActive}>
            Total
            <br />
            100
          </DonutChart>
          <span>Highlighted: {donutActive === null ? 'None' : donutData[donutActive]?.label}</span>
          <DonutChart aria-label="Ring only" data={donutData} legend={false} thickness={10} />
          <DonutChart aria-label="Disabled graph" data={donutData} disabled />
        </div>
      </Window>
    </section>
  );
}
