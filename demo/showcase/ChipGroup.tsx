import { useState } from 'react';
import { ChipGroup } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell, TRAIT_OPTIONS } from './shared';

export const meta: ShowcaseCellMeta = { category: 'select', order: 90 };

export default function ChipGroupCell() {
  const [chips, setChips] = useState<string[]>(['fire']);
  return (
    <Cell name="ChipGroup">
      <div className="sc-stack">
        <ChipGroup aria-label="Attribute" options={TRAIT_OPTIONS} value={chips} onValueChange={setChips} />
        <span>Chosen: {chips.join(', ') || 'None'}</span>
      </div>
    </Cell>
  );
}
