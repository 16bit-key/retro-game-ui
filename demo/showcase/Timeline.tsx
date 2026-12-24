import { Timeline } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 160 };

export default function TimelineCell() {
  return (
    <Cell name="Timeline">
      <Timeline
        aria-label="Travel log"
        items={[
          { title: 'Leave the village', time: 'Day 1', content: 'Set out with bread and water.' },
          { title: 'Pass through the forest', time: 'Day 3' },
          { title: 'Reach the tower', time: 'Day 5', content: 'Toward the light of the window.', current: true },
        ]}
      />
    </Cell>
  );
}
