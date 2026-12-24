import { Chip } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 20 };

export default function ChipCell() {
  return (
    <Cell name="Chip">
      <div className="sc-row">
        <Chip>Display only</Chip>
        <Chip onRemove={() => undefined}>Removable</Chip>
        <Chip defaultSelected onRemove={() => undefined}>
          Selectable and removable
        </Chip>
      </div>
    </Cell>
  );
}
