import { Kbd } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 70 };

export default function KbdCell() {
  return (
    <Cell name="Kbd">
      <span>
        Confirm: <Kbd>Enter</Kbd> / Cancel: <Kbd>Esc</Kbd>
      </span>
    </Cell>
  );
}
