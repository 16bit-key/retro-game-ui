import { PartyList, SpriteIcon } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 230 };

export default function PartyListCell() {
  return (
    <Cell name="PartyList">
      <PartyList
        aria-label="Party"
        defaultValue="a"
        members={[
          { value: 'a', name: 'Hero', level: 12, icon: <SpriteIcon name="hero-boy" scale={2} />, hp: 34, maxHp: 40 },
          { value: 'b', name: 'Mage', level: 10, icon: <SpriteIcon name="girl" scale={2} />, hp: 14, maxHp: 40, statuses: ['Poison'] },
          { value: 'c', name: 'Cleric', level: 9, icon: <SpriteIcon name="professor" scale={2} />, hp: 5, maxHp: 30, statuses: ['Paralysis', 'Sleep'] },
          { value: 'd', name: 'Warrior', level: 8, icon: <SpriteIcon name="slime" scale={2} />, hp: 0, maxHp: 50, disabled: true },
        ]}
      />
    </Cell>
  );
}
