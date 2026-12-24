import { useState } from 'react';
import { Menu, Window } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 30 };

export default function MenuCell() {
  // windows
  const [command, setCommand] = useState('attack');
  return (
    <Cell name="Menu">
      <Window title="Command">
        <Menu
          aria-label="Command"
          value={command}
          onValueChange={setCommand}
          items={[
            { value: 'attack', label: 'Fight' },
            { value: 'magic', label: 'Magic' },
            { value: 'item', label: 'Items' },
            { value: 'run', label: 'Run away', disabled: true },
          ]}
        />
      </Window>
    </Cell>
  );
}
