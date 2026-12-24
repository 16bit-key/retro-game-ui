import { Button, Popover } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 110 };

export default function PopoverCell() {
  return (
    <Cell name="Popover">
      <div className="sc-row">
        <Popover trigger={<Button>Click to open</Button>} aria-label="Description">
          Popover contents
        </Popover>
        <Popover trigger={<Button>Opens when hovered</Button>} openOn="hover" placement="right" aria-label="Hint">
          Show hint
        </Popover>
      </div>
    </Cell>
  );
}
