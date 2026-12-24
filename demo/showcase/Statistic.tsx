import { Statistic } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 110 };

export default function StatisticCell() {
  return (
    <Cell name="Statistic">
      <div className="sc-stack">
        <Statistic label="Gold on hand" value={12800} format={(v) => `${Number(v).toLocaleString('en-US')} G`} trend="up" delta="+300" />
        <Statistic label="Error count" value={3} trend="down" delta="-2" invertTone />
      </div>
    </Cell>
  );
}
