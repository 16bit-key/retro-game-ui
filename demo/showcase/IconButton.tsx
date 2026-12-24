import { IconButton } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 30 };

export default function IconButtonCell() {
  return (
    <Cell name="IconButton">
      <div className="sc-row">
        <IconButton icon="+" aria-label="Add" />
        <IconButton icon="?" aria-label="Help" disabled />
      </div>
    </Cell>
  );
}
