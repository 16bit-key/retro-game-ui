import { useState } from 'react';
import { Select } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 150 };

export default function SelectCell() {
  const [speed, setSpeed] = useState('normal');
  return (
    <Cell name="Select">
      <Select
        label="Speed"
        value={speed}
        onChange={(e) => setSpeed(e.target.value)}
        options={[
          { value: 'slow', label: 'Slow' },
          { value: 'normal', label: 'Normal' },
          { value: 'fast', label: 'Fast' },
        ]}
      />
    </Cell>
  );
}
