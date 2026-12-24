import { Badge } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 10 };

export default function BadgeCell() {
  return (
    <Cell name="Badge">
      <div className="sc-row">
        <Badge>Normal</Badge>
        <Badge tone="accent">NEW</Badge>
        <Badge tone="success">Success</Badge>
        <Badge tone="warning">Caution</Badge>
        <Badge tone="danger">Danger</Badge>
      </div>
    </Cell>
  );
}
