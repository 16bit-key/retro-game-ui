import { useState } from 'react';
import { CloseButton } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 40 };

export default function CloseButtonCell() {
  const [closed, setClosed] = useState(false);
  return (
    <Cell name="CloseButton">
      <div className="sc-row">
        <CloseButton onClick={() => setClosed(true)} />
        <span>{closed ? 'Closed' : '—'}</span>
      </div>
    </Cell>
  );
}
