import { useState } from 'react';
import { Splitter } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 160 };

export default function SplitterCell() {
  const [split, setSplit] = useState(40);
  return (
    <Cell name="Splitter">
      <div style={{ height: '8em' }}>
        <Splitter first="Left" second="Right" value={split} onValueChange={setSplit} />
      </div>
    </Cell>
  );
}
