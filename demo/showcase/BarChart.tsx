import { BarChart } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 120 };

export default function BarChartCell() {
  return (
    <Cell name="BarChart">
      <BarChart
        aria-label="Weapon attack power"
        showValues
        data={[
          { label: 'Sword', value: 40 },
          { label: 'Axe', value: 65 },
          { label: 'Bow', value: 30 },
          { label: 'Staff', value: 50 },
        ]}
      />
    </Cell>
  );
}
