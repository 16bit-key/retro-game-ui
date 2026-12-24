import { useState } from 'react';
import { Treeview } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

const SYSTEM_TREE = [
  {
    value: 'items',
    label: 'Items',
    children: [
      { value: 'potion', label: 'Medicine' },
      { value: 'map', label: 'Map' },
    ],
  },
  { value: 'magic', label: 'Magic', children: [{ value: 'fire', label: 'Fire' }] },
  { value: 'save', label: 'Save' },
];

export const meta: ShowcaseCellMeta = { category: 'basic', order: 170 };

export default function TreeviewCell() {
  // basic / data
  const [treeNode, setTreeNode] = useState('potion');
  return (
    <Cell name="Treeview">
      <div className="sc-stack">
        <Treeview aria-label="System" nodes={SYSTEM_TREE} value={treeNode} onValueChange={setTreeNode} defaultExpanded={['items']} />
        <span>Chosen item: {treeNode}</span>
      </div>
    </Cell>
  );
}
