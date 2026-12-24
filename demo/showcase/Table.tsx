import { Table } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 150 };

export default function TableCell() {
  return (
    <Cell name="Table">
      <Table
        caption="Party"
        columns={[
          { key: 'name', header: 'Name' },
          { key: 'level', header: 'Lv', align: 'right' },
          { key: 'state', header: 'Status', align: 'center' },
        ]}
        rows={[
          { name: 'Traveler', level: 12, state: 'Healthy' },
          { name: 'Mage', level: 10, state: 'Poison' },
        ]}
      />
    </Cell>
  );
}
