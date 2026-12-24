import { useState } from 'react';
import { ColorPicker } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'picker', order: 10 };

export default function ColorPickerCell() {
  // picker
  const [color, setColor] = useState('#2848c8');
  return (
    <Cell name="ColorPicker">
      <div className="sc-stack">
        <ColorPicker label="Color" value={color} onValueChange={setColor} />
        <span>Current color: {color}</span>
      </div>
    </Cell>
  );
}
