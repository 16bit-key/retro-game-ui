import { Table } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 50 };

export default function TableSection() {
  return (
    <section className="demo-section">
      <h2>Table</h2>
      <Table
        caption="Party"
        columns={[
          { key: 'name', header: 'Name' },
          { key: 'level', header: 'Lv', align: 'right' },
          { key: 'hp', header: 'HP', align: 'right' },
          { key: 'state', header: 'Status', align: 'center' },
        ]}
        rows={[
          { name: 'Traveler', level: 12, hp: 82, state: 'Healthy' },
          { name: 'Mage', level: 10, hp: 41, state: 'Poison' },
          { name: 'Warrior', level: 13, hp: 120, state: 'Healthy' },
        ]}
      />
    </section>
  );
}
