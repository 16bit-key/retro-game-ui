import { Avatar } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 30 };

export default function AvatarCell() {
  return (
    <Cell name="Avatar">
      <div className="sc-row">
        <Avatar name="Hero" size="sm" />
        <Avatar name="Mage" status="success" statusLabel="Online" />
        <Avatar name="Cleric" size="lg" status="warning" statusLabel="Stone" />
        <Avatar fallback="★" />
      </div>
    </Cell>
  );
}
