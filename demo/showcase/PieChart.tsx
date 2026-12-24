import { PieChart } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 130 };

export default function PieChartCell() {
  return (
    <Cell name="PieChart">
      <PieChart
        aria-label="Breakdown of items"
        data={[
          { label: 'Weapon', value: 50 },
          { label: 'Armor', value: 30 },
          { label: 'Items', value: 20 },
        ]}
      />
    </Cell>
  );
}
