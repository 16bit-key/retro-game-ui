import { Button, Toolbar } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 30 };

export default function ToolbarCell() {
  return (
    <Cell name="Toolbar">
      <Toolbar title="Adventure Log" actions={<Button>Add</Button>} />
    </Cell>
  );
}
