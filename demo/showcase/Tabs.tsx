import { useState } from 'react';
import { Tabs } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 150 };

export default function TabsCell() {
  const [tab, setTab] = useState('items');
  return (
    <Cell name="Tabs">
      <Tabs
        aria-label="Menu"
        value={tab}
        onValueChange={setTab}
        items={[
          { value: 'items', label: 'Items', content: 'Healing Potion, Antidote, Old Map' },
          { value: 'equip', label: 'Equipment', content: 'Iron Sword, leather armor' },
          { value: 'skills', label: 'Special skill', content: 'Not learned yet', disabled: true },
        ]}
      />
    </Cell>
  );
}
