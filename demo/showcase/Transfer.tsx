import { useState } from 'react';
import { Transfer } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell, PARTY_OPTIONS } from './shared';

export const meta: ShowcaseCellMeta = { category: 'select', order: 80 };

export default function TransferCell() {
  const [members, setMembers] = useState<string[]>(['mage']);
  return (
    <Cell name="Transfer">
      <div className="sc-stack">
        <Transfer
          aria-label="Party"
          options={[...PARTY_OPTIONS, { value: 'bard', label: 'Minstrel' }]}
          value={members}
          onValueChange={setMembers}
          titles={{ source: 'In town', target: 'Party' }}
        />
        <span>Party: {members.join(', ') || 'None'}</span>
      </div>
    </Cell>
  );
}
