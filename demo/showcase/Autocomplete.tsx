import { useState } from 'react';
import { Autocomplete } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell, ITEM_OPTIONS } from './shared';

export const meta: ShowcaseCellMeta = { category: 'select', order: 10 };

export default function AutocompleteCell() {
  // select
  const [item, setItem] = useState('herb');
  return (
    <Cell name="Autocomplete">
      <Autocomplete label="Item (choose from candidates)" options={ITEM_OPTIONS} value={item} onValueChange={setItem} />
    </Cell>
  );
}
