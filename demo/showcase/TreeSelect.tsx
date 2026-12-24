import { useState } from 'react';
import { TreeSelect } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

const GEAR_TREE = [
  {
    value: 'weapon',
    label: 'Weapon',
    children: [
      { value: 'sword', label: 'Sword' },
      { value: 'bow', label: 'Bow', children: [{ value: 'longbow', label: 'Longbow' }] },
    ],
  },
  { value: 'tool', label: 'Items', children: [{ value: 'rope', label: 'Rope' }] },
  { value: 'key', label: 'Key' },
];

export const meta: ShowcaseCellMeta = { category: 'select', order: 50 };

export default function TreeSelectCell() {
  const [gearPick, setGearPick] = useState('sword');
  const [gearPicks, setGearPicks] = useState<string[]>(['sword', 'rope']);
  return (
    <Cell name="TreeSelect">
      <div className="sc-stack">
        <TreeSelect label="Item (single)" nodes={GEAR_TREE} value={gearPick} onValueChange={setGearPick} />
        <TreeSelect multiple label="Item (multiple)" nodes={GEAR_TREE} value={gearPicks} onValueChange={setGearPicks} />
      </div>
    </Cell>
  );
}
