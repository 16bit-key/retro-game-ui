import { Fab } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';
import { useSharedState } from '../useSharedState';

export const meta: ShowcaseCellMeta = { category: 'layout', order: 110 };

export default function FabCell() {
  const [lastAction, setLastAction] = useSharedState('lastAction', 'None');
  return (
    <Cell name="Fab">
      <div className="sc-row">
        <Fab label="Add" onClick={() => setLastAction('Add')}>
          +
        </Fab>
        <span>Last action: {lastAction}</span>
      </div>
    </Cell>
  );
}
