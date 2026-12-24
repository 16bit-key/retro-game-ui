import { useState } from 'react';
import { ExpansionPanels } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 80 };

export default function ExpansionPanelsCell() {
  const [panels, setPanels] = useState<string[]>(['a']);
  return (
    <Cell name="ExpansionPanels">
      <ExpansionPanels
        aria-label="Help"
        multiple
        value={panels}
        onValueChange={setPanels}
        items={[
          { value: 'a', title: 'How to play', content: 'Move with the directional pad and choose with the confirm button.' },
          { value: 'b', title: 'Save', content: 'You can record at any time from the menu.' },
          { value: 'c', title: 'Disabled item', content: 'It cannot be opened.', disabled: true },
        ]}
      />
    </Cell>
  );
}
