import { Badge, Calendar } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'picker', order: 40 };

export default function CalendarCell() {
  return (
    <Cell name="Calendar">
      <Calendar
        showNav
        aria-label="Plan"
        renderDay={(d) => (
          <>
            <span>{d.day}</span>
            {d.day % 7 === 0 && !d.outside ? <Badge>Plan</Badge> : null}
          </>
        )}
      />
    </Cell>
  );
}
