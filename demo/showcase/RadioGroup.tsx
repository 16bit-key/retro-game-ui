import { useState } from 'react';
import { RadioGroup } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 120 };

export default function RadioGroupCell() {
  const [radio, setRadio] = useState('normal');
  return (
    <Cell name="RadioGroup">
      <RadioGroup
        aria-label="Difficulty"
        name="sc-level"
        value={radio}
        onValueChange={setRadio}
        options={[
          { value: 'easy', label: 'Easy' },
          { value: 'normal', label: 'Normal' },
          { value: 'hard', label: 'Hard' },
          { value: 'secret', label: 'Secret', disabled: true },
        ]}
      />
    </Cell>
  );
}
