import { ActionBar, Button } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 60 };

export default function ActionBarCell() {
  return (
    <Cell name="ActionBar">
      <ActionBar inline count={3}>
        <Button>Delete</Button>
        <Button>Copy</Button>
      </ActionBar>
    </Cell>
  );
}
