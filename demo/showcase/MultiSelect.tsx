import { useState } from 'react';
import { MultiSelect } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell, TRAIT_OPTIONS } from './shared';

export const meta: ShowcaseCellMeta = { category: 'select', order: 30 };

export default function MultiSelectCell() {
  const [traits, setTraits] = useState<string[]>(['fire', 'wind']);
  return (
    <Cell name="MultiSelect">
      <MultiSelect label="Attributes (multiple selection)" options={TRAIT_OPTIONS} value={traits} onValueChange={setTraits} />
    </Cell>
  );
}
