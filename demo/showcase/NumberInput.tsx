import { useState } from 'react';
import { NumberInput } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 90 };

export default function NumberInputCell() {
  const [count, setCount] = useState<number | null>(3);
  return (
    <Cell name="NumberInput">
      <NumberInput label="Count" value={count} onValueChange={setCount} min={0} max={10} />
    </Cell>
  );
}
