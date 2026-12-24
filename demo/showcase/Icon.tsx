import { Icon } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 60 };

export default function IconCell() {
  return (
    <Cell name="Icon">
      <div className="sc-row">
        <Icon name="check" size={32} title="Confirmed" />
        <span>
          Mark that follows the font size:<Icon name="search" />
        </span>
      </div>
    </Cell>
  );
}
