import { PopupMenu } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';
import { useSharedState } from '../useSharedState';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 40 };

export default function PopupMenuCell() {
  const [picked, setPicked] = useSharedState('picked', 'None');
  return (
    <Cell name="PopupMenu">
      <div className="sc-stack">
        <PopupMenu
          trigger="Items"
          menuLabel="Item list"
          onSelect={setPicked}
          items={[
            { value: 'use', label: 'Use' },
            { value: 'equip', label: 'Equipment', disabled: true },
            { separator: true },
            { value: 'drop', label: 'Discard' },
          ]}
        />
        <span>Chosen item: {picked}</span>
      </div>
    </Cell>
  );
}
