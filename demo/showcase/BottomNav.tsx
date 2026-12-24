import { useState } from 'react';
import { Badge, BottomNav } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 80 };

export default function BottomNavCell() {
  const [navTab, setNavTab] = useState('home');
  return (
    <Cell name="BottomNav">
      <BottomNav
        label="Bottom nav"
        value={navTab}
        onValueChange={setNavTab}
        items={[
          { value: 'home', label: 'Home', icon: '■' },
          { value: 'mail', label: 'Arrived', icon: '✉', badge: <Badge tone="danger">3</Badge> },
          { value: 'map', label: 'Map', icon: '◆' },
          { value: 'off', label: 'Disabled', icon: '×', disabled: true },
        ]}
      />
    </Cell>
  );
}
