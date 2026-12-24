import { Descriptions } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 120 };

export default function DescriptionsCell() {
  return (
    <Cell name="Descriptions">
      <Descriptions
        title="Status"
        columns={2}
        items={[
          { label: 'Name', value: 'Hero' },
          { label: 'Class', value: 'Warrior' },
          { label: 'Level', value: 12 },
          { label: 'Place', value: 'Village of Beginnings' },
        ]}
      />
    </Cell>
  );
}
