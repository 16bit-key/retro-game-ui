import { useState } from 'react';
import { Cascader } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

const PLACE_OPTIONS = [
  {
    value: 'east',
    label: 'East',
    children: [
      { value: 'forest', label: 'Forest', children: [{ value: 'tower', label: 'Tower' }, { value: 'cave', label: 'Cave' }] },
      { value: 'lake', label: 'Lake' },
    ],
  },
  { value: 'west', label: 'West', children: [{ value: 'desert', label: 'Desert' }] },
  { value: 'village', label: 'Village' },
];

export const meta: ShowcaseCellMeta = { category: 'select', order: 40 };

export default function CascaderCell() {
  const [place, setPlace] = useState<string[]>(['east', 'forest']);
  return (
    <Cell name="Cascader">
      <Cascader label="Place (follow by level)" options={PLACE_OPTIONS} value={place} onValueChange={setPlace} />
    </Cell>
  );
}
