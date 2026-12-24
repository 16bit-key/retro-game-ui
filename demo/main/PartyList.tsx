import { Icon, PartyList, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 330 };

export default function PartyListSection() {
  return (
    <section className="demo-section">
      <h2>Party list</h2>
      <Window title="Party">
        <div className="demo-stack">
          <PartyList
            aria-label="Party"
            defaultValue="a"
            members={[
              { value: 'a', name: 'Hero', level: 12, icon: <Icon name="check" size={24} />, hp: 34, maxHp: 40 },
              { value: 'b', name: 'Mage', level: 10, icon: <Icon name="check" size={24} />, hp: 14, maxHp: 40, statuses: ['Poison'] },
              { value: 'c', name: 'Cleric', level: 9, icon: <Icon name="check" size={24} />, hp: 5, maxHp: 30, statuses: ['Paralysis', 'Sleep'] },
              { value: 'd', name: 'Warrior', level: 8, icon: <Icon name="check" size={24} />, hp: 0, maxHp: 50, disabled: true },
            ]}
          />
        </div>
      </Window>
    </section>
  );
}
