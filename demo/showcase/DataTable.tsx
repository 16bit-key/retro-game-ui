import { useState } from 'react';
import { DataTable } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 10 };

export default function DataTableCell() {
  const [partyPick, setPartyPick] = useState<string[]>([]);
  return (
    <Cell name="DataTable">
      <div className="sc-stack">
        <DataTable
          caption="Party (sort, select, 2 per page)"
          rowKey="id"
          selectable
          selected={partyPick}
          onSelectedChange={setPartyPick}
          pageSize={2}
          columns={[
            { key: 'name', header: 'Name', sortable: true },
            { key: 'level', header: 'Level', align: 'right', sortable: true },
          ]}
          rows={[
            { id: 'hero', name: 'Hero', level: 12 },
            { id: 'mage', name: 'Mage', level: 9 },
            { id: 'monk', name: 'Cleric', level: 15 },
          ]}
        />
        <span>Chosen party members: {partyPick.join(', ') || 'None'}</span>
      </div>
    </Cell>
  );
}
