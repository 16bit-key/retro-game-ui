import { useState } from 'react';
import { Radio } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 110 };

export default function RadioCell() {
  const [single, setSingle] = useState('a');
  return (
    <Cell name="Radio">
      <div className="sc-stack">
        <Radio name="sc-single" label="Choose A" value="a" checked={single === 'a'} onChange={() => setSingle('a')} />
        <Radio name="sc-single" label="Choose B" value="b" checked={single === 'b'} onChange={() => setSingle('b')} />
        <Radio name="sc-single" label="Disabled" value="c" disabled />
      </div>
    </Cell>
  );
}
