import { useState } from 'react';
import { DonutChart } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

const DONUT_DATA = [
  { label: 'Fight', value: 50 },
  { label: 'Magic', value: 30 },
  { label: 'Items', value: 15 },
  { label: 'Run away', value: 5 },
];

export const meta: ShowcaseCellMeta = { category: 'data', order: 140 };

export default function DonutChartCell() {
  const [donutActive, setDonutActive] = useState<number | null>(null);
  return (
    <Cell name="DonutChart">
      <div className="sc-stack">
        <DonutChart aria-label="Breakdown of actions" data={DONUT_DATA} activeIndex={donutActive} onActiveIndexChange={setDonutActive}>
          Total
          <br />
          100
        </DonutChart>
        <span>Highlighted: {donutActive === null ? 'None' : DONUT_DATA[donutActive]?.label}</span>
      </div>
    </Cell>
  );
}
