import { Heatmap } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 160 };

export default function HeatmapCell() {
  return (
    <Cell name="Heatmap">
      <Heatmap
        caption="Defeats per month"
        columns={['Jan', 'Feb', 'Mar', 'Apr']}
        rows={['2025', '2026']}
        values={[
          [0, 12, 48, 96],
          [30, 75, null, 120],
        ]}
      />
    </Cell>
  );
}
