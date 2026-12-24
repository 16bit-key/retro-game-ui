import { AppBar, Button } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 10 };

export default function AppBarCell() {
  return (
    <Cell name="AppBar">
      <AppBar start="Title" center="Main" end={<Button>Settings</Button>} />
    </Cell>
  );
}
