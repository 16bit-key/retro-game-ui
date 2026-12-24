import { Scroller, Window } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 170 };

export default function ScrollerCell() {
  return (
    <Cell name="Scroller">
      <Scroller label="Card list">
        {Array.from({ length: 12 }, (_, i) => (
          <Window key={i} style={{ minWidth: '8em' }}>
            Card{i + 1}
          </Window>
        ))}
      </Scroller>
    </Cell>
  );
}
