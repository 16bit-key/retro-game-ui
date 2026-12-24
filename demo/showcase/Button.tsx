import { Button } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'form', order: 10 };

export default function ButtonCell() {
  return (
    <Cell name="Button">
      <div className="sc-row">
        <Button>Confirm</Button>
        <Button disabled>Close</Button>
      </div>
    </Cell>
  );
}
