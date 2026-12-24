import { useState } from 'react';
import { Slider } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 160 };

export default function SliderCell() {
  const [volume, setVolume] = useState(60);
  return (
    <Cell name="Slider">
      <Slider label="Volume" value={volume} onValueChange={setVolume} showValue />
    </Cell>
  );
}
