import { Button, EmptyState } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'feedback', order: 40 };

export default function EmptyStateCell() {
  return (
    <Cell name="EmptyState">
      <EmptyState icon="∅" title="No items" description="The item bag is empty." actions={<Button>Go looking</Button>} />
    </Cell>
  );
}
