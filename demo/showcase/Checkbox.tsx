import { useState } from 'react';
import { Checkbox } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 100 };

export default function CheckboxCell() {
  const [agree, setAgree] = useState(true);
  return (
    <Cell name="Checkbox">
      <div className="sc-stack">
        <Checkbox label="Show the description" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <Checkbox label="Indeterminate state" indeterminate />
        <Checkbox label="Disabled item" disabled />
      </div>
    </Cell>
  );
}
