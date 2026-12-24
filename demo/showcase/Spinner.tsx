import { Spinner } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'feedback', order: 80 };

export default function SpinnerCell() {
  return (
    <Cell name="Spinner">
      <div className="sc-row">
        <Spinner />
        <Spinner size={40} />
      </div>
    </Cell>
  );
}
