import { useState } from 'react';
import { RangeSlider } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 170 };

export default function RangeSliderCell() {
  const [range, setRange] = useState<[number, number]>([20, 70]);
  return (
    <Cell name="RangeSlider">
      <RangeSlider label="Level range" value={range} onValueChange={setRange} step={5} showValue />
    </Cell>
  );
}
