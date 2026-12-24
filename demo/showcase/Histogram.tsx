import { Histogram } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 150 };

export default function HistogramCell() {
  return (
    <Cell name="Histogram">
      <Histogram label="Brightness distribution" values={[2, 5, 9, 14, 20, 17, 11, 6, 3, 1]} />
    </Cell>
  );
}
