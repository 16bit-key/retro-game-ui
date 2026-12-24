import { Dialog, Window } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 20 };

export default function DialogCell() {
  return (
    <Cell name="Dialog">
      <Window>
        <Dialog text={'Reached the entrance of the forest.\nA strange sound can be heard from deep inside...'} speed={0} />
      </Window>
    </Cell>
  );
}
