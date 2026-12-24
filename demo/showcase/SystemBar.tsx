import { SystemBar } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 20 };

export default function SystemBarCell() {
  return (
    <Cell name="SystemBar">
      <SystemBar start="12:00" end="★ 3" />
    </Cell>
  );
}
