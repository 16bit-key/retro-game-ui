import { Button, Tooltip } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 120 };

export default function TooltipCell() {
  return (
    <Cell name="Tooltip">
      <Tooltip content="The description appears here">
        <Button>View the description</Button>
      </Tooltip>
    </Cell>
  );
}
