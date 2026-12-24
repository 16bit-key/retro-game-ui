import { Chart } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 110 };

export default function ChartCell() {
  return (
    <Cell name="Chart">
      <Chart
        title="Cumulative income and expenses (line)"
        categories={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']}
        series={[
          { name: 'Income', data: [120, 150, 140, 180, 210, 260] },
          { name: 'Spending', data: [100, 130, null, 150, 170, 190] },
        ]}
        formatY={(v) => `${v}G`}
      />
    </Cell>
  );
}
