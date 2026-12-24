import { useState } from 'react';
import { ButtonGroup } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 20 };

export default function ButtonGroupCell() {
  const [btnPress, setBtnPress] = useState('None');
  const [sizePick, setSizePick] = useState('mid');
  return (
    <Cell name="ButtonGroup">
      <div className="sc-stack">
        <ButtonGroup
          aria-label="Controls"
          onItemClick={setBtnPress}
          items={[
            { value: 'new', label: 'New' },
            { value: 'open', label: 'Open' },
            { value: 'save', label: 'Save', disabled: true },
          ]}
        />
        <span>Pressed: {btnPress}</span>
        <ButtonGroup
          aria-label="Size"
          selectable
          value={sizePick}
          onValueChange={setSizePick}
          items={[
            { value: 'small', label: 'Small' },
            { value: 'mid', label: 'Normal' },
            { value: 'large', label: 'Large' },
          ]}
        />
      </div>
    </Cell>
  );
}
