import { Menubar } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';
import { useSharedState } from '../useSharedState';

const MENUBAR_ITEMS = [
  {
    value: 'file',
    label: 'File',
    items: [
      { value: 'new', label: 'Newly' },
      { value: 'save', label: 'Save' },
    ],
  },
  {
    value: 'edit',
    label: 'Edit',
    items: [
      { value: 'undo', label: 'Restore' },
      { value: 'redo', label: 'Retry' },
    ],
  },
];

export const meta: ShowcaseCellMeta = { category: 'layout', order: 130 };

export default function MenubarCell() {
  const [picked, setPicked] = useSharedState('picked', 'None');
  return (
    <Cell name="Menubar">
      <div className="sc-stack">
        <Menubar aria-label="Menu bar" items={MENUBAR_ITEMS} onSelect={(m, i) => setPicked(`${m}/${i}`)} />
        <span>Chosen item: {picked}</span>
      </div>
    </Cell>
  );
}
