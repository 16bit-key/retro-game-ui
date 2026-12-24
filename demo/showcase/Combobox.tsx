import { useState } from 'react';
import { Combobox } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell, ITEM_OPTIONS } from './shared';

export const meta: ShowcaseCellMeta = { category: 'select', order: 20 };

export default function ComboboxCell() {
  const [free, setFree] = useState('');
  return (
    <Cell name="Combobox">
      <Combobox label="Name (free input also allowed)" options={ITEM_OPTIONS} value={free} onValueChange={setFree} placeholder="Type and press Enter" />
    </Cell>
  );
}
