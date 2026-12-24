import { Avatar, Badge, List } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 50 };

export default function ListCell() {
  return (
    <Cell name="List">
      <List
        heading="Party"
        items={[
          { key: 'hero', title: 'Hero', subtitle: 'Level 12', prepend: <Avatar name="H" size="sm" />, append: <Badge tone="success">Healthy</Badge> },
          { key: 'mage', title: 'Mage', subtitle: 'Level 10', prepend: <Avatar name="M" size="sm" />, append: <Badge tone="warning">Poison</Badge> },
          { key: 'monk', title: 'Cleric' },
        ]}
      />
    </Cell>
  );
}
