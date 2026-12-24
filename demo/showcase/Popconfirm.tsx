import { useState } from 'react';
import { Button, Popconfirm } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 130 };

export default function PopconfirmCell() {
  const [deleted, setDeleted] = useState(0);
  return (
    <Cell name="Popconfirm">
      <div className="sc-row">
        <Popconfirm title="Are you sure you want to discard it?" onConfirm={() => setDeleted((n) => n + 1)}>
          <Button>Discard</Button>
        </Popconfirm>
        <span>Times discarded: {deleted}</span>
      </div>
    </Cell>
  );
}
