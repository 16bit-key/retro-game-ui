import { useState } from 'react';
import { Textarea } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 80 };

export default function TextareaCell() {
  const [note, setNote] = useState('Write the travel log\nhere.');
  return (
    <Cell name="Textarea">
      <Textarea label="Comment" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
    </Cell>
  );
}
