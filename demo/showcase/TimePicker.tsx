import { useState } from 'react';
import { TimePicker } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'picker', order: 30 };

export default function TimePickerCell() {
  const [time, setTime] = useState<string | null>('09:30');
  return (
    <Cell name="TimePicker">
      <div className="sc-stack">
        <TimePicker label="Time" value={time} onValueChange={setTime} minuteStep={5} />
        <span>Chosen time: {time ?? 'None'}</span>
      </div>
    </Cell>
  );
}
