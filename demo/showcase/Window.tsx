import { Window } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 10 };

export default function WindowCell() {
  return (
    <Cell name="Window">
      <Window title="Status">Hero Lv.12</Window>
    </Cell>
  );
}
