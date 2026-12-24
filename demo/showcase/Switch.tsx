import { useState } from 'react';
import { Switch } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 130 };

export default function SwitchCell() {
  const [sound, setSound] = useState(true);
  return (
    <Cell name="Switch">
      <div className="sc-stack">
        <Switch label="Music" checked={sound} onChange={(e) => setSound(e.target.checked)} />
        <Switch label="Disabled switch" disabled />
      </div>
    </Cell>
  );
}
