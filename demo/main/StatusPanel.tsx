import { Icon, StatusPanel, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 320 };

export default function StatusPanelSection() {
  return (
    <section className="demo-section">
      <h2>Status display</h2>
      <Window title="Status">
        <div className="demo-stack">
          <StatusPanel
            name="Hero"
            level={12}
            icon={<Icon name="check" size={24} />}
            hp={34}
            maxHp={40}
            sub={8}
            maxSub={20}
            subLabel="MP"
            statuses={['Poison']}
          />
          <StatusPanel name="Mage" level={10} hp={14} maxHp={40} sub={3} maxSub={30} statuses={['Paralysis', 'Sleep']} />
          <StatusPanel name="Near death" level={3} hp={4} maxHp={40} />
        </div>
      </Window>
    </section>
  );
}
