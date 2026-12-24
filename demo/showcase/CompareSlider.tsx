import { useState } from 'react';
import { CompareSlider } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 200 };

export default function CompareSliderCell() {
  const [compare, setCompare] = useState(50);
  return (
    <Cell name="CompareSlider">
      <CompareSlider
        value={compare}
        onValueChange={setCompare}
        before={<div style={{ padding: '2em' }}>Before</div>}
        after={<div style={{ padding: '2em', textAlign: 'right' }}>After</div>}
      />
    </Cell>
  );
}
