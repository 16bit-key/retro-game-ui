import { useState } from 'react';
import { Input } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 60 };

export default function InputCell() {
  // form
  const [name, setName] = useState('Traveler');
  return (
    <Cell name="Input">
      <div className="sc-stack">
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input label="Password" error="Enter at least 4 characters" defaultValue="ab" />
      </div>
    </Cell>
  );
}
