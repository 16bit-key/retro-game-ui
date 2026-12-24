import { Sparkline } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 170 };

export default function SparklineCell() {
  return (
    <Cell name="Sparkline">
      <div className="sc-row">
        <Sparkline aria-label="HP over time" values={[40, 55, 48, 70, 62, 90, 82]} />
        <Sparkline aria-label="MP over time (with area)" values={[30, 28, 35, 20, 25, 40, 38]} area />
      </div>
    </Cell>
  );
}
